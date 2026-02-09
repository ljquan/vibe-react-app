/**
 * 图像生成服务 - 兔子 API
 * 支持多种图像生成模型
 */

import type { TuziApiClient } from './client';
import type { ImageGenerationRequest, ImageGenerationResponse } from './types';

export interface ImageGenerateOptions {
  model?: string;
  size?: string;
  quality?: 'standard' | 'hd';
  style?: 'vivid' | 'natural';
  n?: number;
  responseFormat?: 'url' | 'b64_json';
  image?: string;
}

export class ImageService {
  private client: TuziApiClient;

  constructor(client: TuziApiClient) {
    this.client = client;
  }

  /**
   * 生成图像（通用接口）
   */
  async generate(
    prompt: string,
    options: ImageGenerateOptions = {}
  ): Promise<ImageGenerationResponse> {
    const request: ImageGenerationRequest = {
      model: options.model || 'gpt-4o-image',
      prompt,
      n: options.n ?? 1,
      size: options.size ?? '1024x1024',
      quality: options.quality,
      style: options.style,
      response_format: options.responseFormat,
      image: options.image,
    };

    return this.client.post<ImageGenerationResponse>('/v1/images/generations', request);
  }

  /**
   * 使用 DALL-E 生成图像
   */
  async dalle(prompt: string, size: string = '1024x1024'): Promise<ImageGenerationResponse> {
    return this.generate(prompt, {
      model: 'dall-e-3',
      size,
      quality: 'hd',
    });
  }

  /**
   * 使用 GPT-4o 生成图像
   */
  async gpt4oImage(prompt: string): Promise<ImageGenerationResponse> {
    return this.generate(prompt, {
      model: 'gpt-4o-image',
      size: '1024x1024',
    });
  }

  /**
   * 使用 Flux 生成图像
   */
  async flux(prompt: string): Promise<ImageGenerationResponse> {
    return this.generate(prompt, {
      model: 'flux-1',
      size: '1024x1024',
    });
  }

  /**
   * 使用 Midjourney 生成图像
   */
  async midjourney(prompt: string): Promise<{ taskId: string; status: string }> {
    return this.client.post<{ taskId: string; status: string }>('/v1/midjourney/imagine', {
      action: 'IMAGINE',
      prompt,
    });
  }

  /**
   * 查询 Midjourney 任务状态
   */
  async queryMidjourneyTask(taskId: string): Promise<{
    status: string;
    imageUrl?: string;
    progress?: string;
    buttons?: Array<{ label: string; customId: string }>;
  }> {
    return this.client.post('/v1/midjourney/query', { taskId });
  }

  /**
   * Midjourney Upscale
   */
  async midjourneyUpscale(taskId: string, index: number): Promise<{ taskId: string }> {
    return this.client.post('/v1/midjourney/upscale', {
      action: 'UPSCALE',
      taskId,
      index,
    });
  }

  /**
   * Midjourney Variation
   */
  async midjourneyVariation(taskId: string, index: number): Promise<{ taskId: string }> {
    return this.client.post('/v1/midjourney/variation', {
      action: 'VARIATION',
      taskId,
      index,
    });
  }

  /**
   * 使用可灵生成图像
   */
  async kling(prompt: string): Promise<ImageGenerationResponse> {
    return this.generate(prompt, {
      model: 'kling-1',
      size: '1024x1024',
    });
  }

  /**
   * 使用即梦生成图像
   */
  async seedream(prompt: string): Promise<ImageGenerationResponse> {
    return this.generate(prompt, {
      model: 'seedream',
      size: '1024x1024',
    });
  }
}
