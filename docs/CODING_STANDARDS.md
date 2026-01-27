# 编码规范

## 1. 命名规范

### 文件与目录
- **组件**: PascalCase (e.g., `components/ui/Button.tsx`, `pages/Home.tsx`)
- **Hooks**: camelCase, 以 `use` 开头 (e.g., `hooks/useClickOutside.ts`)
- **工具函数**: kebab-case (e.g., `lib/utils.ts`, `utils/date-utils.ts`)
- **类型定义**: PascalCase 或 kebab-case (e.g., `types/User.ts` 或 `types/user-types.ts`)

### 变量与函数
- **变量/函数**: camelCase (e.g., `const isLoading = true;`, `function handleSubmit() {}`)
- **组件**: PascalCase (e.g., `function UserProfile() {}`)
- **常量**: UPPER_SNAKE_CASE (e.g., `const MAX_COUNT = 10;`)
- **Types/Interfaces**: PascalCase (e.g., `interface UserProps {}`)

## 2. React 最佳实践

### 组件编写
- 优先使用 **Function Components** + **Hooks**。
- 使用 `interface` 定义 Props，并导出。
- 避免在组件内部定义子组件。
- 使用 `clsx` 和 `tailwind-merge` (`cn` helper) 处理类名合并。

```tsx
import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
}

export function Button({ className, variant = 'primary', ...props }: ButtonProps) {
  return (
    <button 
      className={cn(
        "px-4 py-2 rounded transition-colors",
        variant === 'primary' && "bg-blue-500 text-white",
        variant === 'secondary' && "bg-gray-200 text-black",
        className
      )}
      {...props} 
    />
  );
}
```

### Hooks 使用
- 遵循 Hooks 规则（只能在顶层调用，只能在 React 函数中调用）。
- 自定义 Hooks 应封装特定逻辑，保持组件简洁。
- 使用 `useCallback` 和 `useMemo` 优化性能，但不要过度优化。

## 3. 样式规范 (Tailwind CSS)

- 优先使用 Tailwind Utility Classes。
- 遵循移动优先 (Mobile First) 原则。
- 使用 `flex` 和 `grid` 进行布局。
- 避免使用 `style` 属性内联样式，除非是动态值。
- 保持类名顺序一致性（推荐使用 Prettier 插件自动排序）。

```tsx
// ✅ Good
<div className="flex items-center justify-between p-4 bg-white shadow-sm">

// ❌ Bad (Custom CSS files for simple styles)
import './styles.css';
<div className="my-container">
```

## 4. 状态管理 (Zustand)

- 使用 Zustand 管理全局状态。
- Store 应按功能模块划分（Slice pattern）或保持单一 Store（如果规模较小）。
- 避免在 Store 中存储复杂对象（如 DOM 节点）。
- 优先使用 immer middleware 处理嵌套状态更新（可选）。

```tsx
// store/useStore.ts
import { create } from 'zustand';

interface AppState {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

export const useStore = create<AppState>((set) => ({
  theme: 'light',
  toggleTheme: () => set((state) => ({ 
    theme: state.theme === 'light' ? 'dark' : 'light' 
  })),
}));
```

## 5. TypeScript 规范

- 避免使用 `any`，使用 `unknown` 或具体类型。
- 显式定义函数返回类型（可选，但推荐）。
- 使用 `type` 定义联合类型，使用 `interface` 定义对象结构。

## 6. 导入路径

使用路径别名 (`@/*`) 简化导入：

- `@/components`: 组件
- `@/hooks`: Hooks
- `@/lib`: 工具库
- `@/store`: 状态管理
- `@/types`: 类型定义

```tsx
// ✅ Good
import { Button } from '@/components/ui/button';

// ❌ Bad
import { Button } from '../../components/ui/button';
```
