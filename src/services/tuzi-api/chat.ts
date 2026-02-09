/**
 * 聊天服务 - 兔子 API
 */

import type { TuziApiClient } from './client';
import type {
  ChatCompletionRequest,
  ChatCompletionResponse,
  ChatCompletionStreamChunk,
  ChatMessage,
} from './types';

export interface ChatOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  stream?: boolean;
  webSearch?: boolean;
  systemPrompt?: string;
}

export interface ChatStreamCallbacks {
  onChunk?: (content: string) => void;
  onFinish?: (fullContent: string) => void;
  onError?: (error: Error) => void;
}

export class ChatService {
  private client: TuziApiClient;
  private abortControllers: Map<string, AbortController> = new Map();

  constructor(client: TuziApiClient) {
    this.client = client;
  }

  /**
   * 发送单条消息（非流式）
   */
  async sendMessage(message: string, options: ChatOptions = {}): Promise<string> {
    const messages: ChatMessage[] = [];

    if (options.systemPrompt) {
      messages.push({
        role: 'system',
        content: options.systemPrompt,
      });
    }

    messages.push({
      role: 'user',
      content: message,
    });

    const request: ChatCompletionRequest = {
      model: options.model || 'gpt-4o',
      messages,
      temperature: options.temperature ?? 0.7,
      max_tokens: options.maxTokens,
      stream: false,
      web_search: options.webSearch,
    };

    const response = await this.client.createChatCompletion(request);
    const content = response.choices[0]?.message?.content;
    return typeof content === 'string' ? content : '';
  }

  /**
   * 发送消息（流式）
   */
  async streamMessage(
    chatId: string,
    message: string,
    callbacks: ChatStreamCallbacks,
    options: ChatOptions = {}
  ): Promise<void> {
    const abortController = new AbortController();
    this.abortControllers.set(chatId, abortController);

    const messages: ChatMessage[] = [];

    if (options.systemPrompt) {
      messages.push({
        role: 'system',
        content: options.systemPrompt,
      });
    }

    messages.push({
      role: 'user',
      content: message,
    });

    const request: ChatCompletionRequest = {
      model: options.model || 'gpt-4o',
      messages,
      temperature: options.temperature ?? 0.7,
      max_tokens: options.maxTokens,
      stream: true,
      web_search: options.webSearch,
    };

    let fullContent = '';

    try {
      await this.client.createChatCompletionStream(
        request,
        (chunk: ChatCompletionStreamChunk) => {
          const deltaContent = chunk.choices?.[0]?.delta?.content;
          const content = typeof deltaContent === 'string' ? deltaContent : '';
          if (content) {
            fullContent += content;
            callbacks.onChunk?.(content);
          }

          if (chunk.choices?.[0]?.finish_reason) {
            callbacks.onFinish?.(fullContent);
          }
        },
        abortController.signal
      );
    } catch (error) {
      if (abortController.signal.aborted) {
        callbacks.onError?.(new Error('Request aborted'));
      } else {
        callbacks.onError?.(error instanceof Error ? error : new Error(String(error)));
      }
    } finally {
      this.abortControllers.delete(chatId);
    }
  }

  /**
   * 多轮对话（非流式）
   */
  async chat(messages: ChatMessage[], options: ChatOptions = {}): Promise<ChatCompletionResponse> {
    const request: ChatCompletionRequest = {
      model: options.model || 'gpt-4o',
      messages,
      temperature: options.temperature ?? 0.7,
      max_tokens: options.maxTokens,
      stream: false,
      web_search: options.webSearch,
    };

    return this.client.createChatCompletion(request);
  }

  /**
   * 停止流式请求
   */
  stop(chatId: string): void {
    const controller = this.abortControllers.get(chatId);
    if (controller) {
      controller.abort();
      this.abortControllers.delete(chatId);
    }
  }

  /**
   * 停止所有流式请求
   */
  stopAll(): void {
    for (const [chatId, controller] of this.abortControllers) {
      controller.abort();
      this.abortControllers.delete(chatId);
    }
  }
}
