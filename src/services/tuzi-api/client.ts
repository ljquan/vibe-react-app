/**
 * 兔子 API 客户端
 * 封装 HTTP 请求和通用逻辑
 */

import type {
  ApiResponse,
  ApiError,
  TuziApiConfig,
  ChatCompletionRequest,
  ChatCompletionResponse,
  ChatCompletionStreamChunk,
  ModelListResponse,
  AccountInfo,
} from './types';

import { requestLogger } from '../request-logger';

export class TuziApiClient {
  private config: Required<TuziApiConfig>;

  constructor(config: TuziApiConfig) {
    this.config = {
      baseUrl: 'https://api.tu-zi.com',
      timeout: 60000,
      ...config,
    };

    if (!this.config.apiKey) {
      throw new Error('API key is required');
    }
  }

  /**
   * 获取 API Key
   */
  public getApiKey(): string {
    return this.config.apiKey;
  }

  /**
   * 获取 Base URL
   */
  public getBaseUrl(): string {
    return this.config.baseUrl;
  }

  /**
   * 发送 GET 请求
   */
  async get<T>(path: string): Promise<T> {
    const logId = requestLogger.startRequest('GET', path);
    try {
      const response = await fetch(`${this.config.baseUrl}${path}`, {
        method: 'GET',
        headers: this.getHeaders(),
      });

      return this.handleResponse<T>(response, logId);
    } catch (error) {
      requestLogger.failRequest(logId, error);
      throw error;
    }
  }

  /**
   * 发送 POST 请求
   */
  async post<T>(path: string, body: unknown): Promise<T> {
    const logId = requestLogger.startRequest('POST', path, body);
    try {
      const response = await fetch(`${this.config.baseUrl}${path}`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(body),
      });

      return this.handleResponse<T>(response, logId);
    } catch (error) {
      requestLogger.failRequest(logId, error);
      throw error;
    }
  }

  /**
   * 发送表单请求（用于文件上传）
   */
  async postForm<T>(path: string, formData: FormData): Promise<T> {
    const logId = requestLogger.startRequest('POST', path, '[FormData]');
    try {
      const headers = this.getAuthHeader();
      const response = await fetch(`${this.config.baseUrl}${path}`, {
        method: 'POST',
        headers,
        body: formData,
      });

      return this.handleResponse<T>(response, logId);
    } catch (error) {
      requestLogger.failRequest(logId, error);
      throw error;
    }
  }

  /**
   * 流式请求
   */
  async stream(
    path: string,
    body: unknown,
    onChunk: (chunk: ChatCompletionStreamChunk) => void,
    signal?: AbortSignal
  ): Promise<void> {
    const logId = requestLogger.startRequest('POST', path, body);
    try {
      const response = await fetch(`${this.config.baseUrl}${path}`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(body),
        signal,
      });

      if (!response.ok) {
        const errorText = await response.text();
        requestLogger.failRequest(logId, errorText, response.status);
        throw new Error(`Stream request failed: ${response.status} - ${errorText}`);
      }

      requestLogger.completeRequest(logId, response.status, '[Streaming Response - Started]');

      if (!response.body) {
        throw new Error('No response body');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let fullResponseText = '';

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          buffer += chunk;

          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            const trimmedLine = line.trim();
            if (!trimmedLine || trimmedLine === 'data: [DONE]') continue;

            if (trimmedLine.startsWith('data: ')) {
              try {
                const jsonStr = trimmedLine.slice(6);
                const json = JSON.parse(jsonStr) as ChatCompletionStreamChunk;
                onChunk(json);

                // Accumulate content for logging
                if (json.choices?.[0]?.delta?.content) {
                  fullResponseText += json.choices[0].delta.content;
                }
              } catch (e) {
                console.warn('Failed to parse SSE message:', trimmedLine, e);
              }
            }
          }
        }
        // Update log with full content
        requestLogger.completeRequest(
          logId,
          response.status,
          fullResponseText || '[Streaming Response - Empty]'
        );
      } finally {
        reader.releaseLock();
      }
    } catch (error) {
      requestLogger.failRequest(logId, error);
      throw error;
    }
  }

  /**
   * 处理响应
   */
  private async handleResponse<T>(response: Response, logId: string): Promise<T> {
    if (!response.ok) {
      const errorText = await response.text();
      requestLogger.failRequest(logId, errorText, response.status);

      let error: ApiError;
      try {
        error = JSON.parse(errorText) as ApiError;
      } catch {
        error = {
          code: response.status,
          message: errorText || response.statusText,
          request_id: '',
        };
      }
      throw new Error(
        `API Error [${error.code}]: ${error.message} (Request ID: ${error.request_id})`
      );
    }

    try {
      const data = await response.json();
      requestLogger.completeRequest(logId, response.status, data);

      // 检查是否为兔子 API 的标准包装格式 (带有 code 字段)
      if (data && typeof data === 'object' && 'code' in data) {
        const apiResponse = data as ApiResponse<T>;
        if (apiResponse.code !== 0) {
          throw new Error(
            `API Error [${apiResponse.code}]: ${apiResponse.message} (Request ID: ${apiResponse.request_id})`
          );
        }
        return apiResponse.data;
      }

      // 如果没有 code 字段，假设是标准 OpenAI 格式或其他直接返回数据的格式
      return data as T;
    } catch (error) {
      requestLogger.failRequest(logId, error, response.status);
      throw error;
    }
  }

  /**
   * 获取请求头
   */
  private getHeaders(): Record<string, string> {
    return {
      'Content-Type': 'application/json',
      ...this.getAuthHeader(),
    };
  }

  /**
   * 获取认证头
   */
  private getAuthHeader(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.config.apiKey}`,
    };
  }

  // ==================== 系统接口 ====================

  /**
   * 获取账户信息
   */
  async getAccountInfo(): Promise<AccountInfo> {
    return this.get<AccountInfo>('/v1/user/info');
  }

  /**
   * 获取模型列表
   */
  async listModels(): Promise<ModelListResponse> {
    return this.get<ModelListResponse>('/v1/models');
  }

  /**
   * 创建聊天完成（非流式）
   */
  async createChatCompletion(request: ChatCompletionRequest): Promise<ChatCompletionResponse> {
    return this.post<ChatCompletionResponse>('/v1/chat/completions', request);
  }

  /**
   * 创建聊天完成（流式）
   */
  async createChatCompletionStream(
    request: ChatCompletionRequest,
    onChunk: (chunk: ChatCompletionStreamChunk) => void,
    signal?: AbortSignal
  ): Promise<void> {
    return this.stream('/v1/chat/completions', { ...request, stream: true }, onChunk, signal);
  }
}

/**
 * 创建 API 客户端实例
 */
export function createTuziClient(apiKey: string): TuziApiClient {
  return new TuziApiClient({ apiKey });
}
