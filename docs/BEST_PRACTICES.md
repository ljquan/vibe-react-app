# 最佳实践

> 📚 **详细编码规则**请参考 [CODING_RULES.md](./CODING_RULES.md)

## 1. Vibe Coding 理念

Vibe Coding 强调**流畅、直观、高效**的开发体验。

- **所见即所得**: 快速反馈循环，修改代码立即看到效果。
- **极简主义**: 代码简洁，逻辑清晰，去除冗余。
- **工具赋能**: 充分利用现代工具链 (Vite, Tailwind, TypeScript) 提升效率。

## 2. 目录结构设计

采用**功能优先**与**类型优先**混合的结构，保持扁平化。

- `src/components/ui`: 存放无业务逻辑的纯 UI 组件（类似 Shadcn UI）。
- `src/components/shared`: 存放跨功能共享的组件（如 ModelHealthBadge）。
- `src/features`: (可选) 存放特定业务功能的组件、Hooks 和状态。
- `src/pages`: 存放路由页面，页面组件应作为容器，主要负责数据获取和布局。
- `src/layouts`: 存放通用布局（Header, Sidebar, Footer）。
- `src/services`: 存放业务逻辑和 API 调用服务。
- `src/contexts`: 存放 React Context 提供者。

## 3. 组件设计模式

### 组合优于继承

使用 React 的 `children` prop 和组合模式来构建复杂组件。

```tsx
<Card>
  <CardHeader title="Title" />
  <CardContent>...</CardContent>
</Card>
```

### 容器与展示组件分离

- **展示组件 (Presentational)**: 关注 UI 渲染，通过 Props 接收数据和回调。通常在 `components/ui`。
- **容器组件 (Container)**: 关注业务逻辑和数据获取。通常在 `pages` 或 `features`。

## 4. 性能优化

- **Code Splitting**: 使用 React Router 的 `lazy` 加载路由页面。
- **Tree Shaking**: 确保依赖库支持 Tree Shaking（Vite 默认支持）。
- **静态资源优化**: 图片使用 WebP/AVIF 格式，SVG 使用组件引入。
- **避免不必要的重渲染**: 合理使用 `memo`，保持 State 下沉。
- **大列表渲染**: 使用虚拟滚动（如 `react-window`）或分页。
- **视频预览**: 使用 `poster` 属性和图片缩略图，避免直接加载视频。

## 5. 错误处理

- 使用 Error Boundary 捕获组件树中的错误。
- API 请求使用 `try-catch` 或 `.catch()` 处理。
- 全局错误状态管理（可通过 Zustand store 存储 toast 消息）。
- 使用 Sonner 或类似库提供用户友好的错误提示。

## 6. 数据持久化

- **Zustand + localStorage**: 用于用户偏好设置（主题、语言等）。
- **IndexedDB**: 用于大量结构化数据（历史记录、收藏、Blob 数据）。
- **Cache API**: 用于缓存 HTTP 请求（注意：不支持 blob: scheme）。

## 7. 安全性

- 避免在前端存储敏感信息（如 Secret Keys）。
- 防止 XSS: React 默认转义内容，但使用 `dangerouslySetInnerHTML` 时需谨慎。
- 依赖审计: 定期运行 `pnpm audit`。

## 8. Git 工作流

- **feat**: 新功能
- **fix**: 修复 Bug
- **docs**: 文档变更
- **style**: 格式调整
- **refactor**: 重构
- **chore**: 构建/依赖工具变更

推荐使用 Conventional Commits 规范。

## 9. 服务层架构

- **单例模式**: 对于需要控制调用频率的服务（如 API 状态检查），使用单例模式。
- **分离关注点**: 将 API 调用、数据转换、状态管理分离。
- **错误重试**: 对于网络请求，实现指数退避重试机制。

## 10. LLM 集成

- **流式响应**: 使用 Server-Sent Events (SSE) 处理流式聊天响应。
- **模型健康监控**: 使用 ModelHealthContext 和 ModelHealthBadge 显示模型状态。
- **工具调用**: 解析 LLM 响应中的工具调用并执行。
