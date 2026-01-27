# 快速开始指南

欢迎使用 Vibe React App 模板！这是一个现代化的、高性能的 React 开发模板，专为 Vibe Coding 体验打造。

## 技术栈

- **Core**: React 19, Vite 7
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4, clsx, tailwind-merge
- **State Management**: Zustand
- **Routing**: React Router 7
- **Icons**: Lucide React
- **Linting**: ESLint 9 (Flat Config), Prettier

## 前置要求

- **Node.js**: ≥ 20.0.0
- **pnpm**: ≥ 9.0.0 (强制使用 pnpm)

## 安装

### 1. 初始化项目

你可以通过以下两种方式基于本模板初始化新项目。

#### 方式一：使用 degit (推荐)

这是最简单的方式，它会下载模板代码但不会包含 git 历史记录。

```bash
# 在 my-app 目录中初始化新项目
npx degit ljquan/vibe-react-app my-app

# 进入目录
cd my-app

# 安装依赖
pnpm install

# 启动开发服务器
pnpm dev
```

#### 方式二：使用 git clone

如果你想保留 git 历史或为模板做贡献：

```bash
git clone https://github.com/ljquan/vibe-react-app.git my-app
cd my-app

# (可选) 移除原有 git 历史并重新初始化
rm -rf .git
git init

# 安装依赖
pnpm install
```

### 2. 环境变量

复制 `.env.example` (如果存在) 或创建 `.env`:

```env
VITE_APP_TITLE=Vibe React App
VITE_API_URL=http://localhost:3000
```

## 开发命令

```bash
# 启动开发服务器 (http://localhost:3000)
pnpm dev

# 构建生产版本
pnpm build

# 预览生产构建
pnpm preview

# 代码检查与修复
pnpm lint
pnpm lint:fix

# 类型检查
pnpm type-check
```

## 项目结构

```
src/
├── components/
│   └── ui/           # 基础 UI 组件 (Button, Card 等)
├── layouts/          # 页面布局组件 (MainLayout)
├── pages/            # 路由页面组件 (Home)
├── store/            # Zustand 状态管理 (useStore)
├── lib/              # 工具库 (utils, cn)
├── hooks/            # 自定义 Hooks
├── types/            # TypeScript 类型定义
├── App.tsx           # 路由配置
└── main.tsx          # 应用入口
```

## 快速上手开发

### 1. 创建新页面

在 `src/pages` 下创建 `About.tsx`:

```tsx
import { MainLayout } from '@/layouts/MainLayout';

export default function About() {
  return (
    <MainLayout>
      <div className="container mx-auto p-4">
        <h1 className="text-2xl font-bold">关于我们</h1>
      </div>
    </MainLayout>
  );
}
```

### 2. 添加路由

在 `src/App.tsx` 中注册页面:

```tsx
import About from '@/pages/About';

// ... inside Routes
<Route path="/about" element={<About />} />
```

### 3. 使用全局状态

在 `src/store/useStore.ts` 中定义状态，并在组件中使用:

```tsx
import { useStore } from '@/store/useStore';

function ThemeToggle() {
  const { theme, toggleTheme } = useStore();
  return (
    <button onClick={toggleTheme}>
      Current theme: {theme}
    </button>
  );
}
```

### 4. 使用 UI 组件

```tsx
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

function FeatureCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Feature</CardTitle>
      </CardHeader>
      <CardContent>
        <Button variant="default">Action</Button>
      </CardContent>
    </Card>
  );
}
```
