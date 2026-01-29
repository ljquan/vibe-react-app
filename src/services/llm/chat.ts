import type { ChatParams, LLMConfig, LLMMessage } from './types';

/**
 * Chat Service
 * Handles chat requests with streaming response support.
 */
export class ChatService {
  private abortControllers: Map<string, AbortController> = new Map();

  /**
   * Start streaming chat
   */
  async stream(
    chatId: string,
    params: ChatParams,
    config: LLMConfig,
    onChunk: (content: string) => void
  ): Promise<string> {
    const abortController = new AbortController();
    this.abortControllers.set(chatId, abortController);

    try {
      // Convert messages to LLM format
      const llmMessages = this.convertToLLMMessages(params);

      // Make streaming request
      const fullContent = await this.streamChat(
        llmMessages,
        config,
        params.temporaryModel,
        abortController.signal,
        onChunk
      );

      return fullContent;
    } finally {
      this.abortControllers.delete(chatId);
    }
  }

  /**
   * Stop streaming
   */
  stop(chatId: string): void {
    const controller = this.abortControllers.get(chatId);
    if (controller) {
      controller.abort();
      this.abortControllers.delete(chatId);
    }
  }

  /**
   * Convert chat params to LLM message format
   */
  private convertToLLMMessages(params: ChatParams): LLMMessage[] {
    const messages: LLMMessage[] = [];

    // Add system prompt if provided
    if (params.systemPrompt) {
      messages.push({
        role: 'system',
        content: [{ type: 'text', text: params.systemPrompt }],
      });
    }

    // Add history messages
    for (const msg of params.messages) {
      const content: LLMMessage['content'] = [];

      // Add text content
      if (msg.content) {
        content.push({ type: 'text', text: msg.content });
      }

      // Add attachments
      if (msg.attachments) {
        for (const attachment of msg.attachments) {
          if (attachment.type === 'image' || attachment.type === 'video') {
            content.push({
              type: 'image_url',
              image_url: { url: `data:${attachment.mimeType};base64,${attachment.data}` },
            });
          }
        }
      }

      messages.push({
        role: msg.role,
        content,
      });
    }

    // Add new message
    if (params.newContent || params.attachments?.length) {
      const content: LLMMessage['content'] = [];

      if (params.newContent) {
        content.push({ type: 'text', text: params.newContent });
      }

      if (params.attachments) {
        for (const attachment of params.attachments) {
          if (attachment.type === 'image' || attachment.type === 'video') {
            content.push({
              type: 'image_url',
              image_url: { url: `data:${attachment.mimeType};base64,${attachment.data}` },
            });
          }
        }
      }

      messages.push({
        role: 'user',
        content,
      });
    }

    return messages;
  }

  /**
   * Make streaming chat request
   */
  private async streamChat(
    messages: LLMMessage[],
    config: LLMConfig,
    temporaryModel?: string,
    signal?: AbortSignal,
    onChunk?: (content: string) => void
  ): Promise<string> {
    const model = temporaryModel || config.modelName || 'gpt-4o';

    const requestBody = {
      model,
      messages,
      stream: true,
    };

    try {
      const response = await fetch(`${config.baseUrl}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.apiKey}`,
        },
        body: JSON.stringify(requestBody),
        signal,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Chat request failed: ${response.status} - ${errorText}`);
      }

      if (!response.body) {
        throw new Error('No response body');
      }

      // Read stream
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullContent = '';
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        buffer += chunk;

        const lines = buffer.split('\n');
        buffer = lines.pop() || ''; // Keep the last incomplete line in buffer

        for (const line of lines) {
          const trimmedLine = line.trim();
          if (!trimmedLine || trimmedLine === 'data: [DONE]') continue;

          if (trimmedLine.startsWith('data: ')) {
            try {
              const jsonStr = trimmedLine.slice(6);
              const json = JSON.parse(jsonStr);

              const content = json.choices?.[0]?.delta?.content || '';
              if (content) {
                fullContent += content;
                onChunk?.(content);
              }
            } catch (e) {
              console.warn('Failed to parse SSE message:', trimmedLine, e);
            }
          }
        }
      }

      return fullContent;
    } catch (error) {
      if (signal?.aborted) {
        throw new Error('Request aborted');
      }
      console.error('Chat stream error:', error);
      throw error;
    }
  }
}

export const chatService = new ChatService();
