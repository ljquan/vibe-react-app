# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

**Package Manager**: This project uses `pnpm` (v10.0.0). Always use `pnpm` instead of npm or yarn.

- `pnpm dev` - Start development server on port 3000 (auto-opens browser)
- `pnpm build` - Build for production (outputs to `dist/`)
- `pnpm preview` - Preview production build on port 4173
- `pnpm lint` - Run ESLint
- `pnpm lint:fix` - Auto-fix linting issues
- `pnpm format` - Format code with Prettier
- `pnpm type-check` - Run TypeScript type checking without emitting files
- `pnpm size` - Check bundle size limits
- `pnpm size:why` - Analyze bundle size with detailed breakdown

## Architecture Overview

### Vite Configuration

**Important**: The Vite config sets `root: 'src'`, which means:

- The application root is `src/` not the project root
- `index.html` is located at `src/index.html`
- `envDir` points to `../` (project root)
- `publicDir` points to `../public`
- Build output goes to `../dist`

### Routing

Uses React Router 7 with a centralized router configuration in `src/App.tsx`:

- Root route uses `MainLayout` component which provides header, footer, and `<Outlet />` for nested routes
- Routes are defined using `createBrowserRouter` (not the older `BrowserRouter` approach)
- Add new routes as children of the root route in `App.tsx`

### State Management

**Zustand** is used for global state management:

- Store implementation: `src/store/useStore.ts`
- Uses `persist` middleware to save state to localStorage under `app-storage` key
- Current global state includes: `theme`, `sidebarOpen`
- To add new global state, extend the `AppState` interface in `useStore.ts`

### Path Aliases

The following import aliases are configured in both `tsconfig.json` and `vite.config.ts`:

- `@/*` → `src/*`
- `@lib/*` → `src/lib/*`
- `@components/*` → `src/components/*`
- `@hooks/*` → `src/hooks/*`
- `@utils/*` → `src/utils/*`
- `@types/*` → `src/types/*`
- `@constants/*` → `src/constants/*`
- `@services/*` → `src/services/*`

Always use these aliases for imports instead of relative paths (e.g., `import { cn } from '@lib/utils'` not `import { cn } from '../../lib/utils'`).

### UI Components

UI components follow a **shadcn/ui-like pattern**:

- Located in `src/components/ui/`
- Built with `class-variance-authority` (CVA) for variant management
- Use `cn()` utility from `@lib/utils` to merge Tailwind classes with `clsx` and `tailwind-merge`
- Components are designed to be composable and accept className props for customization
- Example: `Button` component uses CVA to define variants (default, destructive, outline, etc.) and sizes (default, sm, lg, icon)

### Styling

**Tailwind CSS 4** is configured with:

- CSS-first configuration via `@theme` directive in `src/index.css`
- Design tokens use CSS variables (HSL color format)
- Automatic dark mode via `prefers-color-scheme` media query
- Color system includes: primary, secondary, destructive, muted, accent, card, popover, etc.
- All colors defined in HSL format for easy manipulation

### TypeScript Configuration

Strict TypeScript settings enabled:

- `strict: true`
- `noUncheckedIndexedAccess: true` - array/object access requires null checks
- `noUnusedLocals: true` and `noUnusedParameters: true`
- `noImplicitReturns: true`
- Unused parameters can be prefixed with `_` to suppress warnings

### ESLint Configuration

Uses **flat config format** (`eslint.config.js`):

- TypeScript ESLint with recommended rules
- React Hooks plugin with recommended rules
- React Refresh plugin for HMR
- `@typescript-eslint/no-explicit-any` set to warn (not error)
- Unused vars starting with `_` are ignored

## Code Style

**Prettier** is configured with:

- Single quotes
- Semicolons enabled
- 2 space indentation
- 100 character line width
- Trailing commas (ES5)

## Project Structure Conventions

- `src/components/` - Reusable React components
  - `src/components/ui/` - Base UI primitives (Button, Card, etc.)
- `src/pages/` - Page-level components (route components)
- `src/layouts/` - Layout components (MainLayout wraps pages with header/footer)
- `src/hooks/` - Custom React hooks (export via `src/hooks/index.ts`)
- `src/lib/` - Third-party library configurations and utilities
- `src/utils/` - Pure utility functions
- `src/store/` - Zustand state management
- `src/types/` - TypeScript type definitions
- `src/constants/` - Application constants
- `src/services/` - Business logic and API calls
- `src/contexts/` - React contexts

## 核心编码规则

> 📚 完整规则详解（包含示例和原因）请参考 [docs/CODING_RULES.md](./docs/CODING_RULES.md)

### UI 与样式规则

1. **Tailwind v4 @theme HSL 颜色**: 在 `@theme` 中定义颜色变量时必须使用 `hsl(var(--xxx))` 格式，否则 HSL 颜色值无法被正确解析

### React 规则

1. **useEffect 中的 setState**: 避免同步调用，使用 `Promise.resolve().then()` 推迟到微任务
2. **useCallback 依赖**: 函数内使用的外部变量必须包含在依赖数组中，或使用 useCallback 包装
3. **对象依赖优化**: 提取原始值（string/number）而非直接使用 `item?.url` 作为依赖
4. **数字输入框编辑**: 分离 onChange（允许自由输入）和 onBlur（验证重置），避免 `Number(v) || default` 导致无法编辑

### IndexedDB 规则

5. **版本升级**: 修改 schema 时递增版本号，在 `onupgradeneeded` 中幂等创建所有 stores
6. **级联删除**: 删除主记录时必须同步删除关联的从记录，保证数据一致性
7. **Blob 存储**: 保存 Blob 对象到 IndexedDB，读取时用 `URL.createObjectURL()` 创建临时 URL
8. **Cache API 限制**: Cache API 不支持 `blob:` scheme，对 blob URL 直接 fetch 而非缓存

### 异步任务规则

9. **长时间任务保存 ID**: 视频生成等长时间任务需保存 API 返回的 `jobId`，便于页面刷新后恢复轮询
10. **数据库操作选择**: 新增用 `add()`，更新现有记录用 `put()`（IndexedDB）

### TypeScript 规则

11. **避免未使用变量**: 移除未使用的变量，或使用 `_` 前缀标记有意忽略
12. **空接口**: 不定义空接口，使用 type alias 或添加属性

## Adding New Features

**Adding a new page:**

1. Create page component in `src/pages/`
2. Add route definition in `src/App.tsx` as a child of the root route
3. Use `MainLayout` parent for standard header/footer

**Adding a new UI component:**

1. Create in `src/components/ui/` following the CVA pattern (see `button.tsx`)
2. Use `cn()` utility for className merging
3. Export variants and props types alongside the component

**Adding global state:**

1. Update `AppState` interface in `src/store/useStore.ts`
2. Add state properties and actions to the store creator function
3. State automatically persists to localStorage via `persist` middleware

**Adding a custom hook:**

1. Create in `src/hooks/`
2. Export from `src/hooks/index.ts` for centralized access
