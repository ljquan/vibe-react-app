# 架构设计

## 系统概览

Vibe React App 采用现代 React 单页应用 (SPA) 架构，基于 Vite 构建，强调模块化、组件化和响应式设计。

## 核心层级

### 1. 表现层 (Presentation Layer)
- **UI Components** (`src/components/ui`): 基础原子组件，无业务逻辑，样式与功能解耦。
- **Layouts** (`src/layouts`): 页面整体结构框架。
- **Pages** (`src/pages`): 路由视图容器，负责组装组件。

### 2. 状态管理层 (State Management Layer)
- **Zustand Store** (`src/store`): 全局应用状态（主题、用户会话、全局 UI 状态）。
- **React Context**: 仅用于不需要频繁更新的依赖注入（如果需要）。
- **Local State**: 组件内部状态 (`useState`, `useReducer`)。

### 3. 业务逻辑层 (Business Logic Layer)
- **Hooks** (`src/hooks`): 复用的业务逻辑封装。
- **Utils** (`src/lib`, `src/utils`): 纯函数工具。

### 4. 基础设施层 (Infrastructure Layer)
- **Router**: React Router 7 路由配置。
- **API Client**: (可选) Axios 或 Fetch 封装。
- **Build Tool**: Vite 配置。

## 数据流向

```mermaid
graph TD
    User[User Interaction] --> Component[React Component]
    Component -->|Call Action| Store[Zustand Store]
    Component -->|Local State| LocalState[useState]
    Store -->|Update State| Component
    Component -->|Fetch Data| API[API Service]
    API -->|Response| Component
```

## 关键决策

1.  **Tailwind CSS**: 采用 Utility-first CSS，减少 CSS 文件体积，提高开发速度。
2.  **Zustand**: 选择 Zustand 而非 Redux，因其更轻量、API 更简洁，且无需 Context Provider 包裹。
3.  **Vite**: 提供极速的 HMR 和构建性能。
4.  **TypeScript**: 全面类型安全，减少运行时错误。
