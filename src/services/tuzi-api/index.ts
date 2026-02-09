/**
 * 兔子 API (Tuzi API) 服务
 * https://tuzi-api.apifox.cn/
 *
 * 提供完整的 AI 服务封装：
 * - 聊天 (Chat) - OpenAI 兼容接口
 * - 图像生成 (Images) - DALL-E, Midjourney, Flux 等
 * - 音频处理 (Audio) - TTS, STT
 * - 视频生成 (Video) - Kling, Luma, Runway 等
 * - 音乐生成 (Music) - Suno, Udio
 * - 模型健康检查 (Health)
 */

export * from './types';
export * from './client';
export * from './chat';
export * from './images';
export * from './audio';
export * from './video';
export * from './music';
export * from './health';

import { TuziApiClient } from './client';
import { ChatService } from './chat';
import { ImageService } from './images';
import { AudioService } from './audio';
import { VideoService } from './video';
import { MusicService } from './music';
import { modelHealthFetcher, isSupportedApiUrl } from './health';
import type { TuziApiConfig } from './types';

/**
 * 兔子 API 主类
 * 统一入口，包含所有服务功能
 */
export class TuziAPI {
  private client: TuziApiClient;

  readonly chat: ChatService;
  readonly images: ImageService;
  readonly audio: AudioService;
  readonly video: VideoService;
  readonly music: MusicService;

  constructor(config: TuziApiConfig) {
    this.client = new TuziApiClient(config);

    this.chat = new ChatService(this.client);
    this.images = new ImageService(this.client);
    this.audio = new AudioService(this.client);
    this.video = new VideoService(this.client);
    this.music = new MusicService(this.client);

    // 如果 API URL 支持健康检查，配置健康检查端点
    if (isSupportedApiUrl(config.baseUrl || 'https://api.tu-zi.com')) {
      modelHealthFetcher.setApiStatusUrl('https://apistatus.tu-zi.com');
    }
  }

  /**
   * 获取原始客户端（用于直接调用）
   */
  getClient(): TuziApiClient {
    return this.client;
  }

  /**
   * 获取账户信息
   */
  async getAccountInfo() {
    return this.client.getAccountInfo();
  }

  /**
   * 获取模型列表
   */
  async listModels() {
    return this.client.listModels();
  }

  /**
   * 获取模型健康状态
   */
  async getModelHealth(intervalMinutes?: number, force?: boolean) {
    return modelHealthFetcher.fetch(intervalMinutes, force);
  }
}

/**
 * 创建兔子 API 实例
 * @param apiKey - API 密钥
 * @example
 * ```typescript
 * const api = createTuziAPI('your-api-key');
 *
 * // 聊天
 * const response = await api.chat.sendMessage('你好');
 *
 * // 生成图像
 * const images = await api.images.generate('一只可爱的兔子');
 *
 * // 生成视频
 * const task = await api.video.kling('科幻场景');
 *
 * // 生成音乐
 * const music = await api.music.sunoGenerate('欢快的流行音乐');
 *
 * // 获取模型健康状态
 * const health = await api.getModelHealth();
 * ```
 */
export function createTuziAPI(apiKey: string): TuziAPI {
  return new TuziAPI({ apiKey });
}

// 默认导出
export default TuziAPI;
