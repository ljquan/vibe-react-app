/**
 * 视频生成服务 - 兔子 API
 * 支持多种视频生成模型
 */

import type { TuziApiClient } from './client';

export interface VideoGenerateOptions {
  model?: string;
  negativePrompt?: string;
  aspectRatio?: '16:9' | '9:16' | '1:1' | '4:3' | '3:4';
  duration?: number;
  imageUrl?: string;
}

export interface VideoTask {
  taskId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  videoUrl?: string;
  progress?: number;
  error?: string;
}

export class VideoService {
  private client: TuziApiClient;

  constructor(client: TuziApiClient) {
    this.client = client;
  }

  /**
   * 生成视频（通用接口）
   */
  async generate(prompt: string, options: VideoGenerateOptions = {}): Promise<VideoTask> {
    const request = {
      model: options.model || 'kling-1.6',
      prompt,
      negative_prompt: options.negativePrompt,
      aspect_ratio: options.aspectRatio || '16:9',
      duration: options.duration,
      image_url: options.imageUrl,
    };

    return this.client.post<VideoTask>('/v1/video/generations', request);
  }

  /**
   * 查询任务状态
   */
  async queryTask(taskId: string): Promise<VideoTask> {
    return this.client.post<VideoTask>('/v1/video/query', { task_id: taskId });
  }

  /**
   * 使用 Kling 生成视频
   */
  async kling(
    prompt: string,
    options: Omit<VideoGenerateOptions, 'model'> = {}
  ): Promise<VideoTask> {
    return this.generate(prompt, { ...options, model: 'kling-1.6' });
  }

  /**
   * Kling 图生视频
   */
  async klingImageToVideo(
    imageUrl: string,
    prompt: string,
    options: Omit<VideoGenerateOptions, 'model' | 'imageUrl'> = {}
  ): Promise<VideoTask> {
    return this.generate(prompt, {
      ...options,
      model: 'kling-1.6',
      imageUrl,
    });
  }

  /**
   * 使用 Luma 生成视频
   */
  async luma(
    prompt: string,
    options: Omit<VideoGenerateOptions, 'model'> = {}
  ): Promise<VideoTask> {
    return this.generate(prompt, { ...options, model: 'luma-1' });
  }

  /**
   * 使用 Runway 生成视频
   */
  async runway(
    prompt: string,
    options: Omit<VideoGenerateOptions, 'model'> = {}
  ): Promise<VideoTask> {
    return this.generate(prompt, { ...options, model: 'runway-2' });
  }

  /**
   * 使用 Pika 生成视频
   */
  async pika(
    prompt: string,
    options: Omit<VideoGenerateOptions, 'model'> = {}
  ): Promise<VideoTask> {
    return this.generate(prompt, { ...options, model: 'pika-2' });
  }

  /**
   * 使用 Vidu 生成视频
   */
  async vidu(
    prompt: string,
    options: Omit<VideoGenerateOptions, 'model'> = {}
  ): Promise<VideoTask> {
    return this.generate(prompt, { ...options, model: 'vidu-1' });
  }

  /**
   * 使用 Pixverse 生成视频
   */
  async pixverse(
    prompt: string,
    options: Omit<VideoGenerateOptions, 'model'> = {}
  ): Promise<VideoTask> {
    return this.generate(prompt, { ...options, model: 'pixverse-2' });
  }

  /**
   * 使用 Seedance 生成视频
   */
  async seedance(
    prompt: string,
    options: Omit<VideoGenerateOptions, 'model'> = {}
  ): Promise<VideoTask> {
    return this.generate(prompt, { ...options, model: 'seedance-1' });
  }

  /**
   * 使用 Sora 生成视频
   */
  async sora(
    prompt: string,
    options: Omit<VideoGenerateOptions, 'model'> = {}
  ): Promise<VideoTask> {
    return this.generate(prompt, { ...options, model: 'sora-1' });
  }

  /**
   * 使用 Veo 生成视频
   */
  async veo(prompt: string, options: Omit<VideoGenerateOptions, 'model'> = {}): Promise<VideoTask> {
    return this.generate(prompt, { ...options, model: 'veo-2' });
  }
}
