/**
 * 音乐生成服务 - 兔子 API
 * 支持 Suno 和 Udio 等音乐生成模型
 */

import type { TuziApiClient } from './client';

export interface SunoGenerateOptions {
  model?: string;
  gptDescriptionPrompt?: string;
  makeInstrumental?: boolean;
  mv?: string;
  tags?: string;
  title?: string;
}

export interface SunoCustomOptions {
  model?: string;
  lyrics: string;
  tags: string;
  title: string;
  makeInstrumental?: boolean;
  mv?: string;
}

export interface SunoSong {
  id: string;
  title: string;
  lyric: string;
  audio_url: string;
  video_url: string;
  image_url: string;
  model?: string;
  prompt?: string;
  tags?: string;
  duration?: number;
  status?: string;
}

export interface MusicTask {
  taskId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  songs?: SunoSong[];
  error?: string;
}

export class MusicService {
  private client: TuziApiClient;

  constructor(client: TuziApiClient) {
    this.client = client;
  }

  // ==================== Suno 音乐生成 ====================

  /**
   * Suno 灵感模式生成音乐
   */
  async sunoGenerate(prompt: string, options: SunoGenerateOptions = {}): Promise<MusicTask> {
    const request = {
      model: options.model || 'suno-v4',
      prompt,
      gpt_description_prompt: options.gptDescriptionPrompt || prompt,
      make_instrumental: options.makeInstrumental ?? false,
      mv: options.mv || 'chirp-v3-0',
      tags: options.tags,
      title: options.title,
    };

    return this.client.post<MusicTask>('/v1/suno/generate', request);
  }

  /**
   * Suno 自定义模式生成音乐
   */
  async sunoCustom(options: SunoCustomOptions): Promise<MusicTask> {
    const request = {
      model: options.model || 'suno-v4',
      lyrics: options.lyrics,
      tags: options.tags,
      title: options.title,
      make_instrumental: options.makeInstrumental ?? false,
      mv: options.mv || 'chirp-v3-0',
    };

    return this.client.post<MusicTask>('/v1/suno/custom', request);
  }

  /**
   * Suno 生成纯音乐
   */
  async sunoInstrumental(
    prompt: string,
    options: Omit<SunoGenerateOptions, 'makeInstrumental'> = {}
  ): Promise<MusicTask> {
    return this.sunoGenerate(prompt, { ...options, makeInstrumental: true });
  }

  /**
   * Suno 续写音乐
   */
  async sunoContinue(audioId: string, continueAt: number): Promise<MusicTask> {
    return this.client.post<MusicTask>('/v1/suno/continue', {
      audio_id: audioId,
      continue_at: continueAt,
    });
  }

  /**
   * Suno 查询任务状态
   */
  async sunoQueryTask(taskId: string): Promise<MusicTask> {
    return this.client.post<MusicTask>('/v1/suno/query', { task_id: taskId });
  }

  // ==================== Udio 音乐生成 ====================

  /**
   * Udio 生成音乐
   */
  async udioGenerate(
    prompt: string,
    options: {
      model?: string;
      seed?: number;
      audioConditioning?: string;
      mode?: 'generate' | 'extend' | 'remix';
    } = {}
  ): Promise<MusicTask> {
    const request = {
      model: options.model || 'udio-v1',
      prompt,
      seed: options.seed,
      audio_conditioning: options.audioConditioning,
      mode: options.mode || 'generate',
    };

    return this.client.post<MusicTask>('/v1/udio/generate', request);
  }

  /**
   * Udio 查询任务状态
   */
  async udioQueryTask(taskId: string): Promise<MusicTask> {
    return this.client.post<MusicTask>('/v1/udio/query', { task_id: taskId });
  }
}
