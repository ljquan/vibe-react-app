import { useState, useRef, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { createTuziAPI, type TuziAPI } from '@/services/tuzi-api';
import { fetchPricingData, type GroupInfo, type ModelInfo } from '@/services/tuzi-api/pricing';
import {
  Send,
  Image,
  Music,
  Video,
  Key,
  Loader2,
  CheckCircle,
  Square,
  Upload,
  X,
  FileText,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { LogViewer } from '@/components/LogViewer';

// API 配置存储 key
const API_KEY_STORAGE_KEY = 'tuzi_api_key';

const convertFileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
};

export default function ApiTest() {
  const [apiKey, setApiKey] = useState(() => localStorage.getItem(API_KEY_STORAGE_KEY) || '');
  const [isConfigured, setIsConfigured] = useState(false);
  const [groups, setGroups] = useState<Record<string, GroupInfo>>({});
  const [allModels, setAllModels] = useState<ModelInfo[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<string>('default');
  const [api, setApi] = useState<TuziAPI | null>(null);
  const { toast } = useToast();

  // Load pricing data
  useEffect(() => {
    fetchPricingData()
      .then((data) => {
        setGroups(data.data.group_info);
        setAllModels(data.data.model_info);

        // Set default group logic
        if (data.data.group_info['default']) {
          setSelectedGroup('default');
        } else {
          const groupKeys = Object.keys(data.data.group_info);
          const firstGroup = groupKeys[0];
          if (firstGroup) {
            setSelectedGroup(firstGroup);
          }
        }
      })
      .catch((error) => {
        console.error('Failed to load pricing data:', error);
        toast({
          title: '加载模型数据失败',
          description: '无法获取最新的模型和分组信息',
          variant: 'destructive',
        });
      });
  }, [toast]);

  // Filter models based on selected group
  const availableModels = useMemo(() => {
    return allModels.filter((m) => m.enable_groups && m.enable_groups.includes(selectedGroup));
  }, [allModels, selectedGroup]);

  // Initialize API function
  const initializeAPI = (key: string) => {
    try {
      setApi(createTuziAPI(key));
      setIsConfigured(true);
      localStorage.setItem(API_KEY_STORAGE_KEY, key);
      toast({
        title: 'API 配置成功',
        description: '已连接到兔子 API',
      });
    } catch (error) {
      toast({
        title: 'API 配置失败',
        description: error instanceof Error ? error.message : '未知错误',
        variant: 'destructive',
      });
    }
  };

  // 从 localStorage 加载 API key - 已在 useState 初始化中处理

  const handleSaveApiKey = () => {
    if (!apiKey.trim()) {
      toast({
        title: '请输入 API Key',
        variant: 'destructive',
      });
      return;
    }
    initializeAPI(apiKey);
  };

  const handleClearApiKey = () => {
    setApiKey('');
    setIsConfigured(false);
    setApi(null);
    localStorage.removeItem(API_KEY_STORAGE_KEY);
    toast({
      title: 'API Key 已清除',
    });
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">兔子 API 测试</h1>
        <p className="text-muted-foreground">
          测试兔子 API 的各项功能，包括聊天、图像生成、视频生成、音乐生成等
        </p>
      </div>

      {/* API Key 配置 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="h-5 w-5" />
            API 配置
          </CardTitle>
          <CardDescription>配置您的兔子 API Key 以开始测试</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Select value={selectedGroup} onValueChange={setSelectedGroup} disabled={isConfigured}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="选择分组" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(groups).map(([key, info]) => (
                  <SelectItem key={key} value={key}>
                    {info.DisplayName || key}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Input
              type="password"
              placeholder="请输入兔子 API Key"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              disabled={isConfigured}
              className="flex-1"
            />
            {!isConfigured ? (
              <Button onClick={handleSaveApiKey}>
                <CheckCircle className="h-4 w-4 mr-2" />
                保存
              </Button>
            ) : (
              <Button variant="destructive" onClick={handleClearApiKey}>
                清除
              </Button>
            )}
          </div>
          {isConfigured && (
            <Badge variant="success" className="bg-green-100 text-green-800">
              <CheckCircle className="h-3 w-3 mr-1" />
              已连接
            </Badge>
          )}
        </CardContent>
      </Card>

      {isConfigured && api && (
        <Tabs defaultValue="chat" className="space-y-4">
          <TabsList className="grid h-auto grid-cols-2 gap-2 lg:grid-cols-5">
            <TabsTrigger value="chat" className="flex items-center gap-2">
              <Send className="h-4 w-4" />
              聊天
            </TabsTrigger>
            <TabsTrigger value="images" className="flex items-center gap-2">
              <Image className="h-4 w-4" />
              图像
            </TabsTrigger>
            {/* <TabsTrigger value="audio-tts" className="flex items-center gap-2">
              <Mic className="h-4 w-4" />
              TTS
            </TabsTrigger> */}
            <TabsTrigger value="video" className="flex items-center gap-2">
              <Video className="h-4 w-4" />
              视频
            </TabsTrigger>
            <TabsTrigger value="audio" className="flex items-center gap-2">
              <Music className="h-4 w-4" />
              音频
            </TabsTrigger>
            <TabsTrigger value="logs" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              日志
            </TabsTrigger>
          </TabsList>

          <TabsContent value="chat">
            <ChatTest api={api} models={availableModels} />
          </TabsContent>
          <TabsContent value="images">
            <ImageTest api={api} models={availableModels} />
          </TabsContent>
          {/* <TabsContent value="audio-tts">
            <AudioTest api={api} models={availableModels} />
          </TabsContent> */}
          <TabsContent value="video">
            <VideoTest api={api} models={availableModels} />
          </TabsContent>
          <TabsContent value="audio">
            <AudioGenerationTest api={api} models={availableModels} />
          </TabsContent>
          <TabsContent value="logs">
            <LogViewer />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}

// ==================== 聊天测试组件 ====================
function ChatTest({ api, models }: { api: TuziAPI; models: ModelInfo[] }) {
  const [message, setMessage] = useState('');
  const [response, setResponse] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [model, setModel] = useState('gpt-4o');
  const [isStreaming, setIsStreaming] = useState(true);
  const abortControllerRef = useRef<string>('');
  const { toast } = useToast();

  const chatModels = useMemo(() => {
    if (!models || models.length === 0) return [];
    return models.filter((m: ModelInfo) => {
      const tags = String(m.tags || '');
      const name = String(m.model_name || '');
      return (
        tags.includes('对话') ||
        tags.includes('chat') ||
        (!tags && (name.includes('gpt') || name.includes('claude') || name.includes('gemini')))
      );
    });
  }, [models]);

  useEffect(() => {
    if (chatModels.length > 0 && !chatModels.find((m) => m.model_name === model)) {
      const timer = setTimeout(() => {
        setModel(chatModels[0]!.model_name);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [chatModels, model]);

  const handleSend = async () => {
    if (!message.trim()) return;

    setIsLoading(true);
    setResponse('');
    const chatId = Date.now().toString();
    abortControllerRef.current = chatId;

    try {
      if (isStreaming) {
        let fullContent = '';
        await api.chat.streamMessage(
          chatId,
          message,
          {
            onChunk: (content) => {
              fullContent += content;
              setResponse(fullContent);
            },
            onFinish: () => {
              setIsLoading(false);
            },
            onError: (error) => {
              toast({
                title: '请求失败',
                description: error.message,
                variant: 'destructive',
              });
              setIsLoading(false);
            },
          },
          { model, stream: true }
        );
      } else {
        const result = await api.chat.sendMessage(message, { model });
        setResponse(result);
        setIsLoading(false);
      }
    } catch (error) {
      toast({
        title: '请求失败',
        description: error instanceof Error ? error.message : '未知错误',
        variant: 'destructive',
      });
      setIsLoading(false);
    }
  };

  const handleStop = () => {
    api.chat.stop(abortControllerRef.current);
    setIsLoading(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>聊天测试</CardTitle>
        <CardDescription>测试 OpenAI 兼容的聊天接口</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <div className="flex-1">
            <Label>模型</Label>
            <Select value={model} onValueChange={setModel}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {chatModels.length > 0 ? (
                  chatModels.map((m) => (
                    <SelectItem key={m.model_name} value={m.model_name}>
                      {m.model_name}
                    </SelectItem>
                  ))
                ) : (
                  <>
                    <SelectItem value="gpt-4o">GPT-4o</SelectItem>
                    <SelectItem value="gpt-4o-mini">GPT-4o Mini</SelectItem>
                    <SelectItem value="claude-3-5-sonnet">Claude 3.5 Sonnet</SelectItem>
                    <SelectItem value="gemini-1.5-pro">Gemini 1.5 Pro</SelectItem>
                  </>
                )}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-end">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isStreaming}
                onChange={(e) => setIsStreaming(e.target.checked)}
                className="rounded border-gray-300"
              />
              <span className="text-sm">流式响应</span>
            </label>
          </div>
        </div>

        <Textarea
          placeholder="输入消息..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={3}
        />

        <div className="flex gap-2">
          {!isLoading ? (
            <Button onClick={handleSend} disabled={!message.trim()}>
              <Send className="h-4 w-4 mr-2" />
              发送
            </Button>
          ) : (
            <Button variant="destructive" onClick={handleStop}>
              <Square className="h-4 w-4 mr-2" />
              停止
            </Button>
          )}
        </div>

        {response && (
          <div className="mt-4">
            <Label>响应</Label>
            <ScrollArea className="h-[300px] w-full rounded-md border p-4">
              <div className="whitespace-pre-wrap">{response}</div>
            </ScrollArea>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ==================== 图像测试组件 ====================
function ImageTest({ api, models }: { api: TuziAPI; models: ModelInfo[] }) {
  const [prompt, setPrompt] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [model, setModel] = useState('flux-schnell');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [referenceImage, setReferenceImage] = useState('');
  const [referenceImageFile, setReferenceImageFile] = useState<File | null>(null);
  const { toast } = useToast();

  const imageModels = useMemo(() => {
    if (!models || models.length === 0) return [];
    return models.filter((m) => m.tags && (m.tags.includes('生图') || m.tags.includes('image')));
  }, [models]);

  useEffect(() => {
    if (imageModels.length > 0 && !imageModels.find((m) => m.model_name === model)) {
      setModel(imageModels[0]!.model_name);
    }
  }, [imageModels, model]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: '图片过大',
          description: '请上传小于 10MB 的图片',
          variant: 'destructive',
        });
        return;
      }
      try {
        const base64 = await convertFileToBase64(file);
        setReferenceImage(base64);
        setReferenceImageFile(file);
      } catch {
        toast({
          title: '图片读取失败',
          description: '无法读取图片文件',
          variant: 'destructive',
        });
      }
    }
  };

  const removeImage = () => {
    setReferenceImage('');
    setReferenceImageFile(null);
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setIsLoading(true);
    setImageUrl('');

    // Map aspect ratio to size
    let size = '1024x1024';
    if (aspectRatio === '16:9') size = '1024x576'; // Approximate for flux/others
    if (aspectRatio === '9:16') size = '576x1024';
    if (aspectRatio === '4:3') size = '1024x768';
    if (aspectRatio === '3:4') size = '768x1024';

    // For DALL-E 3 specifically
    if (model === 'dall-e-3') {
      if (aspectRatio === '16:9') size = '1792x1024';
      if (aspectRatio === '1:1') size = '1024x1024';
      // DALL-E 3 only supports limited sizes, maybe handle specifically or let API error out/adjust
    }

    try {
      const result = await api.images.generate(prompt, {
        model,
        size,
        image: referenceImage || undefined,
      });
      if (result.data?.[0]?.url) {
        setImageUrl(result.data[0].url.trim());
      }
    } catch (error) {
      toast({
        title: '生成失败',
        description: error instanceof Error ? error.message : '未知错误',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>图像生成测试</CardTitle>
        <CardDescription>测试图像生成接口</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label>模型</Label>
            <Select value={model} onValueChange={setModel}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {imageModels.length > 0 ? (
                  imageModels.map((m) => (
                    <SelectItem key={m.model_name} value={m.model_name}>
                      {m.model_name}
                    </SelectItem>
                  ))
                ) : (
                  <>
                    <SelectItem value="flux-schnell">Flux Schnell</SelectItem>
                    <SelectItem value="flux-dev">Flux Dev</SelectItem>
                    <SelectItem value="flux-1.1-pro">Flux 1.1 Pro</SelectItem>
                    <SelectItem value="ideogram-v2">Ideogram V2</SelectItem>
                    <SelectItem value="recraft-v3">Recraft V3</SelectItem>
                    <SelectItem value="dall-e-3">DALL-E 3</SelectItem>
                    <SelectItem value="gpt-4o-image">GPT-4o Image</SelectItem>
                    <SelectItem value="midjourney-6">Midjourney V6</SelectItem>
                  </>
                )}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>比例</Label>
            <div className="flex gap-2 mt-2">
              {['1:1', '16:9', '9:16', '4:3', '3:4'].map((ratio) => (
                <Button
                  key={ratio}
                  variant={aspectRatio === ratio ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setAspectRatio(ratio)}
                  className="flex-1"
                >
                  {ratio}
                </Button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <Label>参考图 (可选)</Label>
          <div className="mt-2">
            {!referenceImage ? (
              <div className="flex items-center justify-center w-full">
                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <Upload className="w-8 h-8 mb-2 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">点击或拖拽上传图片</p>
                  </div>
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={handleFileChange}
                  />
                </label>
              </div>
            ) : (
              <div className="relative inline-block">
                <img
                  src={referenceImage}
                  alt="Reference"
                  className="h-32 w-auto rounded-lg border object-cover"
                />
                <Button
                  variant="destructive"
                  size="icon"
                  className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                  onClick={removeImage}
                >
                  <X className="h-3 w-3" />
                </Button>
                <span className="text-xs text-muted-foreground block mt-1 text-center truncate max-w-[128px]">
                  {referenceImageFile?.name}
                </span>
              </div>
            )}
          </div>
        </div>

        <Textarea
          placeholder="描述你想要生成的图像..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={3}
        />

        <Button onClick={handleGenerate} disabled={isLoading || !prompt.trim()}>
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              生成中...
            </>
          ) : (
            <>
              <Image className="h-4 w-4 mr-2" />
              生成图像
            </>
          )}
        </Button>

        {imageUrl && (
          <div className="mt-4">
            <Label>生成结果</Label>
            <img
              src={imageUrl}
              alt="Generated"
              className="mt-2 rounded-lg border max-w-full h-auto"
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ==================== 视频测试组件 ====================
function VideoTest({ api, models }: { api: TuziAPI; models: ModelInfo[] }) {
  const [prompt, setPrompt] = useState('');
  const [taskId, setTaskId] = useState('');
  const [taskStatus, setTaskStatus] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [model, setModel] = useState('kling-v1');
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16' | '1:1'>('16:9');
  const [duration, setDuration] = useState(5);
  const [referenceImage, setReferenceImage] = useState('');
  const [referenceImageFile, setReferenceImageFile] = useState<File | null>(null);
  const { toast } = useToast();

  const videoModels = useMemo(() => {
    if (!models || models.length === 0) return [];
    return models.filter((m) => m.tags && (m.tags.includes('视频') || m.tags.includes('video')));
  }, [models]);

  useEffect(() => {
    if (videoModels.length > 0 && !videoModels.find((m) => m.model_name === model)) {
      const timer = setTimeout(() => {
        setModel(videoModels[0]!.model_name);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [videoModels, model]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: '图片过大',
          description: '请上传小于 10MB 的图片',
          variant: 'destructive',
        });
        return;
      }
      try {
        const base64 = await convertFileToBase64(file);
        setReferenceImage(base64);
        setReferenceImageFile(file);
      } catch {
        toast({
          title: '图片读取失败',
          description: '无法读取图片文件',
          variant: 'destructive',
        });
      }
    }
  };

  const removeImage = () => {
    setReferenceImage('');
    setReferenceImageFile(null);
  };

  const handleGenerate = async () => {
    if (!prompt.trim() && !referenceImage) return;

    setIsLoading(true);
    setTaskId('');
    setTaskStatus('');
    setVideoUrl('');

    try {
      const result = await api.video.generate(prompt, {
        model,
        aspectRatio,
        duration,
        imageUrl: referenceImage || undefined,
      });
      setTaskId(result.taskId);
      setTaskStatus(result.status);

      // 开始轮询任务状态
      pollTaskStatus(result.taskId);
    } catch (error) {
      toast({
        title: '提交失败',
        description: error instanceof Error ? error.message : '未知错误',
        variant: 'destructive',
      });
      setIsLoading(false);
    }
  };

  const pollTaskStatus = async (id: string) => {
    const checkStatus = async () => {
      try {
        const result = await api.video.queryTask(id);
        setTaskStatus(result.status);

        if (result.status === 'completed' && result.videoUrl) {
          setVideoUrl(result.videoUrl);
          setIsLoading(false);
        } else if (result.status === 'failed') {
          setIsLoading(false);
          toast({
            title: '生成失败',
            description: result.error || '未知错误',
            variant: 'destructive',
          });
        } else {
          // 继续轮询
          setTimeout(() => checkStatus(), 3000);
        }
      } catch (error) {
        setIsLoading(false);
        toast({
          title: '查询状态失败',
          description: error instanceof Error ? error.message : '未知错误',
          variant: 'destructive',
        });
      }
    };

    checkStatus();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>视频生成测试</CardTitle>
        <CardDescription>测试视频生成接口（支持轮询任务状态）</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label>模型</Label>
            <Select value={model} onValueChange={setModel}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {videoModels.length > 0 ? (
                  videoModels.map((m) => (
                    <SelectItem key={m.model_name} value={m.model_name}>
                      {m.model_name}
                    </SelectItem>
                  ))
                ) : (
                  <>
                    <SelectItem value="kling-v1">Kling 1.0</SelectItem>
                    <SelectItem value="kling-v1-pro">Kling 1.0 Pro</SelectItem>
                    <SelectItem value="minimax-video-01">Minimax Video</SelectItem>
                    <SelectItem value="cogvideox">CogVideoX</SelectItem>
                    <SelectItem value="luma-ray-2">Luma Ray 2</SelectItem>
                    <SelectItem value="runway-gen3-alpha-turbo">Runway Gen3 Alpha Turbo</SelectItem>
                    <SelectItem value="kling-1.6">Kling 1.6</SelectItem>
                    <SelectItem value="luma-1">Luma 1.0</SelectItem>
                    <SelectItem value="runway-2">Runway Gen2</SelectItem>
                  </>
                )}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>时长</Label>
            <div className="flex gap-2 mt-2">
              {[5, 10].map((d) => (
                <Button
                  key={d}
                  variant={duration === d ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setDuration(d)}
                  className="flex-1"
                >
                  {d}秒
                </Button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <Label>比例</Label>
          <div className="flex gap-2 mt-2">
            {['16:9', '9:16', '1:1'].map((ratio) => (
              <Button
                key={ratio}
                variant={aspectRatio === ratio ? 'default' : 'outline'}
                size="sm"
                onClick={() => setAspectRatio(ratio as '16:9' | '9:16' | '1:1')}
                className="flex-1"
              >
                {ratio}
              </Button>
            ))}
          </div>
        </div>

        <div>
          <Label>参考图 (可选 - 图生视频)</Label>
          <div className="mt-2">
            {!referenceImage ? (
              <div className="flex items-center justify-center w-full">
                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <Upload className="w-8 h-8 mb-2 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">点击或拖拽上传图片</p>
                  </div>
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={handleFileChange}
                  />
                </label>
              </div>
            ) : (
              <div className="relative inline-block">
                <img
                  src={referenceImage}
                  alt="Reference"
                  className="h-32 w-auto rounded-lg border object-cover"
                />
                <Button
                  variant="destructive"
                  size="icon"
                  className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                  onClick={removeImage}
                >
                  <X className="h-3 w-3" />
                </Button>
                <span className="text-xs text-muted-foreground block mt-1 text-center truncate max-w-[128px]">
                  {referenceImageFile?.name}
                </span>
              </div>
            )}
          </div>
        </div>

        <Textarea
          placeholder="描述你想要生成的视频..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={3}
        />

        <Button
          onClick={handleGenerate}
          disabled={isLoading || (!prompt.trim() && !referenceImage)}
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              生成中...
            </>
          ) : (
            <>
              <Video className="h-4 w-4 mr-2" />
              生成视频
            </>
          )}
        </Button>

        {taskId && (
          <div className="mt-4 space-y-2">
            <div className="text-sm">
              <span className="font-medium">任务 ID:</span> {taskId}
            </div>
            <div className="text-sm">
              <span className="font-medium">状态:</span>{' '}
              <Badge
                variant={
                  taskStatus === 'completed'
                    ? 'success'
                    : taskStatus === 'failed'
                      ? 'destructive'
                      : 'default'
                }
              >
                {taskStatus}
              </Badge>
            </div>
          </div>
        )}

        {videoUrl && (
          <div className="mt-4">
            <Label>生成结果</Label>
            <video controls className="mt-2 w-full rounded-lg border">
              <source src={videoUrl} />
              您的浏览器不支持视频播放
            </video>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ==================== 音频生成测试组件 ====================
function AudioGenerationTest({ api, models }: { api: TuziAPI; models: ModelInfo[] }) {
  const [prompt, setPrompt] = useState('');
  const [taskId, setTaskId] = useState('');
  const [taskStatus, setTaskStatus] = useState('');
  const [songs, setSongs] = useState<
    Array<{ id: string; title: string; audio_url: string; lyric: string }>
  >([]);
  const [isLoading, setIsLoading] = useState(false);
  const [model, setModel] = useState('suno-v4');
  const { toast } = useToast();

  const audioModels = useMemo(() => {
    if (!models || models.length === 0) return [];
    return models.filter(
      (m) =>
        m.tags &&
        (m.tags.includes('音频') ||
          m.tags.includes('audio') ||
          m.tags.includes('音乐') ||
          m.tags.includes('music'))
    );
  }, [models]);

  useEffect(() => {
    if (audioModels.length > 0 && !audioModels.find((m) => m.model_name === model)) {
      const timer = setTimeout(() => {
        setModel(audioModels[0]!.model_name);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [audioModels, model]);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setIsLoading(true);
    setTaskId('');
    setTaskStatus('');
    setSongs([]);

    try {
      const result = await api.music.sunoGenerate(prompt, { model });
      setTaskId(result.taskId);
      setTaskStatus(result.status);

      if (result.songs) {
        setSongs(result.songs);
      }

      // 开始轮询任务状态
      pollTaskStatus(result.taskId);
    } catch (error) {
      toast({
        title: '提交失败',
        description: error instanceof Error ? error.message : '未知错误',
        variant: 'destructive',
      });
      setIsLoading(false);
    }
  };

  const pollTaskStatus = async (id: string) => {
    const checkStatus = async () => {
      try {
        const result = await api.music.sunoQueryTask(id);
        setTaskStatus(result.status);

        if (result.songs) {
          setSongs(result.songs);
        }

        if (result.status === 'completed') {
          setIsLoading(false);
        } else if (result.status === 'failed') {
          setIsLoading(false);
          toast({
            title: '生成失败',
            description: result.error || '未知错误',
            variant: 'destructive',
          });
        } else {
          // 继续轮询
          setTimeout(() => checkStatus(), 5000);
        }
      } catch (error) {
        setIsLoading(false);
        toast({
          title: '查询状态失败',
          description: error instanceof Error ? error.message : '未知错误',
          variant: 'destructive',
        });
      }
    };

    checkStatus();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>音频生成测试</CardTitle>
        <CardDescription>测试音频/音乐生成接口</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label>模型</Label>
          <Select value={model} onValueChange={setModel}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {audioModels.length > 0 ? (
                audioModels.map((m) => (
                  <SelectItem key={m.model_name} value={m.model_name}>
                    {m.model_name}
                  </SelectItem>
                ))
              ) : (
                <>
                  <SelectItem value="suno-v4">Suno V4</SelectItem>
                  <SelectItem value="suno-v3.5">Suno V3.5</SelectItem>
                </>
              )}
            </SelectContent>
          </Select>
        </div>

        <Textarea
          placeholder="描述你想要生成的音频风格、主题..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={3}
        />

        <Button onClick={handleGenerate} disabled={isLoading || !prompt.trim()}>
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              生成中...
            </>
          ) : (
            <>
              <Music className="h-4 w-4 mr-2" />
              生成音频
            </>
          )}
        </Button>

        {taskId && (
          <div className="mt-4 space-y-2">
            <div className="text-sm">
              <span className="font-medium">任务 ID:</span> {taskId}
            </div>
            <div className="text-sm">
              <span className="font-medium">状态:</span>{' '}
              <Badge
                variant={
                  taskStatus === 'completed'
                    ? 'success'
                    : taskStatus === 'failed'
                      ? 'destructive'
                      : 'default'
                }
              >
                {taskStatus}
              </Badge>
            </div>
          </div>
        )}

        {songs.length > 0 && (
          <div className="mt-4 space-y-4">
            <Label>生成结果</Label>
            {songs.map((song) => (
              <div key={song.id} className="p-4 border rounded-lg space-y-2">
                <div className="font-medium">{song.title}</div>
                <audio controls className="w-full">
                  <source src={song.audio_url} />
                  您的浏览器不支持音频播放
                </audio>
                {song.lyric && (
                  <details className="text-sm">
                    <summary className="cursor-pointer">查看歌词</summary>
                    <pre className="mt-2 p-2 bg-muted rounded text-xs whitespace-pre-wrap">
                      {song.lyric}
                    </pre>
                  </details>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
