import type { TuziApiClient } from '../tuzi-api/client';
import type { ChatParams } from './types';
import type { ChatMessage, ChatCompletionRequest, ChatMessageContent } from '../tuzi-api/types';

/**
 * Chat Service - 应用层聊天服务
 *
 * 基于 tuzi-api 客户端封装，专注于应用层业务逻辑：
 * - 消息格式转换
 * - 会话管理
 * - 流式控制
 */
export class ChatService {
  private abortControllers: Map<string, AbortController> = new Map();

  /**
   * Start streaming chat
   * @param chatId 会话 ID，用于控制该会话的流式请求
   * @param params 聊天参数
   * @param client Tuzi API 客户端实例
   * @param onChunk 流式回调
   */
  async stream(
    chatId: string,
    params: ChatParams,
    client: TuziApiClient,
    onChunk: (content: string) => void
  ): Promise<string> {
    const abortController = new AbortController();
    this.abortControllers.set(chatId, abortController);

    try {
      // 转换消息格式
      const messages = this.convertToLLMMessages(params);

      // 构建请求
      const request: ChatCompletionRequest = {
        model: params.temporaryModel || 'gpt-4o',
        messages,
        stream: true,
      };

      // 使用 tuzi-api 客户端发送流式请求
      let fullContent = '';
      await client.createChatCompletionStream(
        request,
        (chunk) => {
          const deltaContent = chunk.choices?.[0]?.delta?.content;
          const content = typeof deltaContent === 'string' ? deltaContent : '';
          if (content) {
            fullContent += content;
            onChunk(content);
          }
        },
        abortController.signal
      );

      return fullContent;
    } finally {
      this.abortControllers.delete(chatId);
    }
  }

  /**
   * Stop streaming by chatId
   */
  stop(chatId: string): void {
    const controller = this.abortControllers.get(chatId);
    if (controller) {
      controller.abort();
      this.abortControllers.delete(chatId);
    }
  }

  /**
   * Stop all streaming requests
   */
  stopAll(): void {
    for (const [chatId, controller] of this.abortControllers) {
      controller.abort();
      this.abortControllers.delete(chatId);
    }
  }

  /**
   * Convert chat params to LLM message format
   */
  private convertToLLMMessages(params: ChatParams): ChatMessage[] {
    const messages: ChatMessage[] = [];

    // Add system prompt if provided
    if (params.systemPrompt) {
      messages.push({
        role: 'system',
        content: params.systemPrompt,
      });
    }

    // Add history messages
    for (const msg of params.messages) {
      const content: ChatMessageContent[] = [];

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
              image_url: {
                url: `data:${attachment.mimeType};base64,${attachment.data}`,
                detail: 'auto',
              },
            });
          }
        }
      }

      messages.push({
        role: msg.role,
        content: content as ChatMessage['content'],
      });
    }

    // Add new message
    if (params.newContent || params.attachments?.length) {
      const content: ChatMessageContent[] = [];

      if (params.newContent) {
        content.push({ type: 'text', text: params.newContent });
      }

      if (params.attachments) {
        for (const attachment of params.attachments) {
          if (attachment.type === 'image' || attachment.type === 'video') {
            content.push({
              type: 'image_url',
              image_url: {
                url: `data:${attachment.mimeType};base64,${attachment.data}`,
                detail: 'auto',
              },
            });
          }
        }
      }

      messages.push({
        role: 'user',
        content: content as ChatMessage['content'],
      });
    }

    return messages;
  }
}

export const chatService = new ChatService();
