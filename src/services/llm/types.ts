/**
 * LLM Service Types
 * 简化后的 LLM 服务类型，复用 tuzi-api 的基础类型
 */

// 从 tuzi-api 重新导出常用类型
export type { ChatRole, ChatMessage, ChatAttachment } from '../tuzi-api/types';

/**
 * Chat request parameters - 应用层参数
 */
export interface ChatParams {
  /** Chat history messages */
  messages: Array<{
    role: 'user' | 'assistant' | 'system';
    content: string;
    attachments?: Array<{
      type: 'image' | 'file' | 'video';
      name: string;
      mimeType: string;
      data: string;
    }>;
  }>;
  /** New message content */
  newContent: string;
  /** Attachments for the new message */
  attachments?: Array<{
    type: 'image' | 'file' | 'video';
    name: string;
    mimeType: string;
    data: string;
  }>;
  /** Temporary model override */
  temporaryModel?: string;
  /** System prompt */
  systemPrompt?: string;
}

/**
 * LLM API configuration
 */
export interface LLMConfig {
  apiKey: string;
  baseUrl: string;
  modelName?: string;
}
