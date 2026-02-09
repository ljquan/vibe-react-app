/**
 * 兔子 API (Tuzi API) 类型定义
 * https://tuzi-api.apifox.cn/
 */

// ==================== 通用类型 ====================

export interface ApiResponse<T> {
  code: number;
  message: string;
  request_id: string;
  data: T;
}

export interface ApiError {
  code: number;
  message: string;
  request_id: string;
}

export interface TuziApiConfig {
  apiKey: string;
  baseUrl?: string;
  timeout?: number;
}

// ==================== OpenAI 兼容接口 ====================

export type ChatRole = 'system' | 'user' | 'assistant' | 'function' | 'tool';

export interface ChatMessage {
  role: ChatRole;
  content: string | Array<ChatMessageContent>;
  name?: string;
  tool_calls?: Array<{
    id: string;
    type: 'function';
    function: {
      name: string;
      arguments: string;
    };
  }>;
  tool_call_id?: string;
}

export interface ChatMessageContent {
  type: 'text' | 'image_url';
  text?: string;
  image_url?: {
    url: string;
    detail?: 'auto' | 'low' | 'high';
  };
}

/**
 * Chat attachment (image/file) - 应用层附件类型
 */
export interface ChatAttachment {
  type: 'image' | 'file' | 'video';
  name: string;
  mimeType: string;
  /** Base64 encoded data */
  data: string;
}

export interface ChatCompletionRequest {
  model: string;
  messages: ChatMessage[];
  temperature?: number;
  top_p?: number;
  n?: number;
  stream?: boolean;
  stop?: string | string[];
  max_tokens?: number;
  presence_penalty?: number;
  frequency_penalty?: number;
  logit_bias?: Record<string, number>;
  user?: string;
  web_search?: boolean;
  response_format?: {
    type: 'text' | 'json_object';
  };
}

export interface ChatCompletionResponse {
  id: string;
  object: 'chat.completion';
  created: number;
  model: string;
  choices: Array<{
    index: number;
    message: ChatMessage;
    finish_reason: 'stop' | 'length' | 'function_call' | 'tool_calls' | 'content_filter' | null;
  }>;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export interface ChatCompletionStreamChunk {
  id: string;
  object: 'chat.completion.chunk';
  created: number;
  model: string;
  choices: Array<{
    index: number;
    delta: Partial<ChatMessage>;
    finish_reason: 'stop' | 'length' | 'function_call' | 'tool_calls' | 'content_filter' | null;
  }>;
}

// ==================== 图像生成 ====================

export interface ImageGenerationRequest {
  model: string;
  prompt: string;
  n?: number;
  size?: string;
  quality?: 'standard' | 'hd';
  style?: 'vivid' | 'natural';
  response_format?: 'url' | 'b64_json';
  user?: string;
  image?: string; // Reference image (base64 or URL)
}

export interface ImageGenerationResponse {
  created: number;
  data: Array<{
    url?: string;
    b64_json?: string;
    revised_prompt?: string;
  }>;
}

// ==================== 音频接口 ====================

export interface AudioSpeechRequest {
  model: string;
  input: string;
  voice: 'alloy' | 'echo' | 'fable' | 'onyx' | 'nova' | 'shimmer';
  response_format?: 'mp3' | 'opus' | 'aac' | 'flac' | 'wav' | 'pcm';
  speed?: number;
}

export interface AudioTranscriptionRequest {
  file: File | Blob;
  model: string;
  language?: string;
  prompt?: string;
  response_format?: 'json' | 'text' | 'srt' | 'verbose_json' | 'vtt';
  temperature?: number;
  timestamp_granularities?: ('word' | 'segment')[];
}

export interface AudioTranscriptionResponse {
  text: string;
  task?: string;
  language?: string;
  duration?: number;
  words?: Array<{
    word: string;
    start: number;
    end: number;
  }>;
  segments?: Array<{
    id: number;
    seek: number;
    start: number;
    end: number;
    text: string;
    tokens: number[];
    temperature: number;
    avg_logprob: number;
    compression_ratio: number;
    no_speech_prob: number;
  }>;
}

// ==================== Midjourney 接口 ====================

export type MidjourneyAction =
  | 'IMAGINE'
  | 'UPSCALE'
  | 'VARIATION'
  | 'REROLL'
  | 'DESCRIBE'
  | 'BLEND'
  | 'SWAP_FACE';

export interface MidjourneyRequest {
  action: MidjourneyAction;
  prompt?: string;
  taskId?: string;
  index?: number;
  base64Array?: string[];
  content?: string;
}

export interface MidjourneyResponse {
  code: number;
  description: string;
  result: string;
}

export interface MidjourneyTask {
  id: string;
  action: MidjourneyAction;
  status: 'NOT_START' | 'IN_PROGRESS' | 'SUCCESS' | 'FAILURE';
  prompt?: string;
  promptEn?: string;
  description?: string;
  failReason?: string;
  startTime?: number;
  finishTime?: number;
  progress?: string;
  imageUrl?: string;
  buttons?: Array<{
    label: string;
    customId: string;
  }>;
  properties?: Record<string, unknown>;
}

// ==================== 视频生成 ====================

export interface VideoGenerationRequest {
  model: string;
  prompt: string;
  negative_prompt?: string;
  aspect_ratio?: '16:9' | '9:16' | '1:1' | '4:3' | '3:4';
  duration?: number;
  image_url?: string;
}

export interface VideoGenerationResponse {
  task_id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  video_url?: string;
  progress?: number;
  error?: string;
}

// ==================== Suno 音乐生成 ====================

export interface SunoGenerateRequest {
  model?: string;
  prompt?: string;
  lyrics?: string;
  tags?: string;
  title?: string;
  make_instrumental?: boolean;
  mv?: string;
  gpt_description_prompt?: string;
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

// ==================== 模型列表 ====================

export interface Model {
  id: string;
  object: 'model';
  created: number;
  owned_by: string;
}

export interface ModelListResponse {
  object: 'list';
  data: Model[];
}

// ==================== 账户信息 ====================

export interface AccountInfo {
  id: string;
  email?: string;
  name?: string;
  balance: number;
  currency: string;
  total_quota?: number;
  used_quota?: number;
}

// ==================== 文件上传 ====================

export interface FileUploadResponse {
  id: string;
  object: 'file';
  bytes: number;
  created_at: number;
  filename: string;
  purpose: string;
  status: 'uploaded' | 'processed' | 'error';
}

// ==================== 任务查询 ====================

export interface TaskQueryRequest {
  task_id: string;
}

export interface TaskQueryResponse {
  task_id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  result?: unknown;
  progress?: number;
  error?: string;
  created_at: number;
  updated_at: number;
}
