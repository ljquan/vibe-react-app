import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export default function Docs() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Documentation</h1>
        <p className="text-muted-foreground">
          Guides and reference documentation for Vibe React App.
        </p>
      </div>
      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Getting Started</CardTitle>
          </CardHeader>
          <CardContent>
            <p>
              Welcome to the Vibe React App documentation. This template is designed to help you
              build modern React applications with speed and confidence.
            </p>
            <p className="mt-4">
              To get started, edit <code>src/pages/Home.tsx</code> and save to reload.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Project Structure</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <code>src/components</code> - Reusable UI components
              </li>
              <li>
                <code>src/layouts</code> - Page layouts
              </li>
              <li>
                <code>src/pages</code> - Route components
              </li>
              <li>
                <code>src/hooks</code> - Custom React hooks
              </li>
              <li>
                <code>src/store</code> - Global state management
              </li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>大模型调用（LLM Integration）</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <section>
              <h3 className="text-lg font-semibold mb-2">概述</h3>
              <p className="text-muted-foreground">
                本应用集成了大语言模型（LLM）调用功能，支持流式响应、多模态输入（文本、图片、视频）和灵活的配置选项。
                基于 OpenAI 兼容的 API 接口，可以无缝接入多种 LLM 服务提供商。
              </p>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-2">核心功能</h3>
              <ul className="list-disc pl-6 space-y-1 text-muted-foreground">
                <li>
                  <strong>流式响应</strong> - 实时接收和展示 AI 的回复内容
                </li>
                <li>
                  <strong>多模态支持</strong> - 支持文本、图片、视频等多种输入格式
                </li>
                <li>
                  <strong>会话历史</strong> - 自动维护完整的对话上下文
                </li>
                <li>
                  <strong>模型切换</strong> - 支持临时模型覆盖和动态切换
                </li>
                <li>
                  <strong>自定义提示</strong> - 支持系统级提示词（System Prompt）
                </li>
                <li>
                  <strong>请求中断</strong> - 支持随时取消正在进行的请求
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-2">API 配置</h3>
              <p className="text-sm text-muted-foreground mb-2">LLMConfig 接口定义：</p>
              <div className="bg-muted p-4 rounded-md overflow-x-auto">
                <pre className="text-sm">
                  {`interface LLMConfig {
  apiKey: string;        // API 密钥
  baseUrl: string;       // API 基础 URL
  modelName?: string;    // 模型名称（如 'gpt-4o'）
  maxRetries?: number;    // 最大重试次数
  retryDelay?: number;   // 重试延迟（毫秒）
  timeout?: number;      // 超时时间（毫秒）
}`}
                </pre>
              </div>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-2">使用示例</h3>
              <p className="text-sm text-muted-foreground mb-2">基本流式调用：</p>
              <div className="bg-muted p-4 rounded-md overflow-x-auto">
                <pre className="text-sm">
                  {`import { chatService } from '@/services/llm';

// 配置
const config = {
  apiKey: 'your-api-key',
  baseUrl: 'https://api.openai.com',
  modelName: 'gpt-4o'
};

// 调用参数
const params = {
  messages: [
    { role: 'user', content: '你好' },
    { role: 'assistant', content: '你好！有什么我可以帮助你的吗？' }
  ],
  newContent: '介绍一下人工智能',
  systemPrompt: '你是一个友好的助手'
};

// 流式调用
await chatService.stream(
  'chat-1',
  params,
  config,
  (chunk) => {
    console.log('收到内容:', chunk);
  }
);`}
                </pre>
              </div>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-2">多模态输入示例</h3>
              <p className="text-sm text-muted-foreground mb-2">支持图片和视频输入：</p>
              <div className="bg-muted p-4 rounded-md overflow-x-auto">
                <pre className="text-sm">
                  {`const params = {
  messages: [],
  newContent: '描述这张图片',
  attachments: [
    {
      type: 'image',
      name: 'image.jpg',
      mimeType: 'image/jpeg',
      data: 'base64-encoded-image-data'
    }
  ]
};

await chatService.stream('chat-2', params, config, onChunk);`}
                </pre>
              </div>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-2">服务架构</h3>
              <ul className="list-disc pl-6 space-y-1 text-muted-foreground">
                <li>
                  <code>ChatService</code> - 核心聊天服务类，处理流式请求
                </li>
                <li>
                  <code>ModelHealthService</code> - 模型健康状态监控服务
                </li>
                <li>
                  <code>ModelHealthContext</code> - React Context 提供模型健康状态
                </li>
              </ul>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
