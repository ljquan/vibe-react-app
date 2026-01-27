# 最佳实践

## 1. Vibe Coding 理念

Vibe Coding 强调**流畅、直观、高效**的开发体验。

- **所见即所得**: 快速反馈循环，修改代码立即看到效果。
- **极简主义**: 代码简洁，逻辑清晰，去除冗余。
- **工具赋能**: 充分利用现代工具链 (Vite, Tailwind, TypeScript) 提升效率。

## 2. 目录结构设计

采用**功能优先**与**类型优先**混合的结构，保持扁平化。

- `src/components/ui`: 存放无业务逻辑的纯 UI 组件（类似 Shadcn UI）。
- `src/features`: (可选) 存放特定业务功能的组件、Hooks 和状态。
- `src/pages`: 存放路由页面，页面组件应作为容器，主要负责数据获取和布局。
- `src/layouts`: 存放通用布局（Header, Sidebar, Footer）。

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

## 5. 错误处理

- 使用 Error Boundary 捕获组件树中的错误。
- API 请求使用 `try-catch` 或 `.catch()` 处理。
- 全局错误状态管理（可通过 Zustand store 存储 toast 消息）。

## 6. 安全性

- 避免在前端存储敏感信息（如 Secret Keys）。
- 防止 XSS: React 默认转义内容，但使用 `dangerouslySetInnerHTML` 时需谨慎。
- 依赖审计: 定期运行 `pnpm audit`。

## 7. Git 工作流

- **feat**: 新功能
- **fix**: 修复 Bug
- **docs**: 文档变更
- **style**: 格式调整
- **refactor**: 重构
- **chore**: 构建/依赖工具变更

推荐使用 Conventional Commits 规范。
