/**
 * 音频服务 - 兔子 API
 * 支持语音合成和语音识别
 */

import type { TuziApiClient } from './client';

export interface TextToSpeechOptions {
  model?: string;
  voice?: 'alloy' | 'echo' | 'fable' | 'onyx' | 'nova' | 'shimmer';
  responseFormat?: 'mp3' | 'opus' | 'aac' | 'flac' | 'wav' | 'pcm';
  speed?: number;
}

export interface SpeechToTextOptions {
  model?: string;
  language?: string;
  prompt?: string;
  responseFormat?: 'json' | 'text' | 'srt' | 'verbose_json' | 'vtt';
  temperature?: number;
}

export class AudioService {
  private client: TuziApiClient;

  constructor(client: TuziApiClient) {
    this.client = client;
  }

  /**
   * 文本转语音 (TTS)
   */
  async textToSpeech(text: string, options: TextToSpeechOptions = {}): Promise<Blob> {
    const request = {
      model: options.model || 'tts-1',
      input: text,
      voice: options.voice || 'alloy',
      response_format: options.responseFormat || 'mp3',
      speed: options.speed ?? 1.0,
    };

    const response = await fetch(`${this.client.getBaseUrl()}/v1/audio/speech`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.client.getApiKey()}`,
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`TTS failed: ${response.status} - ${errorText}`);
    }

    return response.blob();
  }

  /**
   * 语音转文本 (STT / 转录)
   */
  async speechToText(
    audioFile: File | Blob,
    options: SpeechToTextOptions = {}
  ): Promise<{ text: string }> {
    const formData = new FormData();
    formData.append('file', audioFile);
    formData.append('model', options.model || 'whisper-1');

    if (options.language) {
      formData.append('language', options.language);
    }
    if (options.prompt) {
      formData.append('prompt', options.prompt);
    }
    if (options.responseFormat) {
      formData.append('response_format', options.responseFormat);
    }
    if (options.temperature !== undefined) {
      formData.append('temperature', String(options.temperature));
    }

    return this.client.postForm<{ text: string }>('/v1/audio/transcriptions', formData);
  }

  /**
   * 语音翻译（翻译成英文）
   */
  async translate(
    audioFile: File | Blob,
    options: Omit<SpeechToTextOptions, 'language'> = {}
  ): Promise<{ text: string }> {
    const formData = new FormData();
    formData.append('file', audioFile);
    formData.append('model', options.model || 'whisper-1');

    if (options.prompt) {
      formData.append('prompt', options.prompt);
    }
    if (options.responseFormat) {
      formData.append('response_format', options.responseFormat);
    }
    if (options.temperature !== undefined) {
      formData.append('temperature', String(options.temperature));
    }

    return this.client.postForm<{ text: string }>('/v1/audio/translations', formData);
  }
}
