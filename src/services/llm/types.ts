/**
 * LLM Service Types
 * 定义 LLM 服务相关的类型
 */

/**
 * Chat message role
 */
export type ChatRole = 'user' | 'assistant' | 'system';

/**
 * Chat attachment (image/file)
 */
export interface ChatAttachment {
  type: 'image' | 'file' | 'video';
  name: string;
  mimeType: string;
  /** Base64 encoded data */
  data: string;
}

/**
 * Chat message for streaming
 */
export interface ChatMessage {
  role: ChatRole;
  content: string;
  /** Attachments (base64 encoded) */
  attachments?: ChatAttachment[];
}

/**
 * Chat request parameters
 */
export interface ChatParams {
  /** Chat history messages */
  messages: ChatMessage[];
  /** New message content */
  newContent: string;
  /** Attachments for the new message */
  attachments?: ChatAttachment[];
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
  maxRetries?: number;
  retryDelay?: number;
  timeout?: number;
}

/**
 * LLM message format (internal API format)
 */
export interface LLMMessage {
  role: ChatRole;
  content: Array<{
    type: 'text' | 'image_url';
    text?: string;
    image_url?: { url: string };
  }>;
}
