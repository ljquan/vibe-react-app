---
name: theme-color-optimization
overview: 优化项目主题配色，将亮色模式下接近纯黑的颜色调整为柔和的深灰色，改善视觉体验
design:
  architecture:
    framework: react
    component: shadcn
  styleKeywords:
    - Modern
    - Clean
    - Comfortable
  fontSystem:
    fontFamily: Inter
    heading:
      size: 32px
      weight: 600
    subheading:
      size: 18px
      weight: 500
    body:
      size: 16px
      weight: 400
  colorSystem:
    primary:
      - '#2D3748'
      - '#4A5568'
    background:
      - '#FFFFFF'
      - '#F7FAFC'
    text:
      - '#2D3748'
      - '#4A5568'
    functional:
      - '#E53E3E'
      - '#38A169'
todos:
  - id: optimize-light-theme
    content: 优化亮色模式配色，调整过深的颜色变量
    status: completed
  - id: optimize-dark-theme
    content: 优化暗色模式配色，调整过浅的颜色变量
    status: completed
  - id: verify-components
    content: 验证所有页面和组件的显示效果
    status: completed
    dependencies:
      - optimize-light-theme
      - optimize-dark-theme
  - id: test-theme-toggle
    content: 测试亮色/暗色模式切换效果
    status: completed
    dependencies:
      - verify-components
---

## 产品概述

优化 Vibe React App 的主题配色系统，避免使用纯黑的线条或文字，提升视觉舒适度和可读性。

## 核心功能

- 调整亮色模式下的前景色、主色、次要前景色等，从接近纯黑（亮度 3.9%-10%）提升到柔和的深灰色（亮度 15%-20%）
- 优化暗色模式下的前景色和主色，避免过于刺眼的纯白，调整为柔和的浅灰色
- 保持配色系统的一致性，确保所有组件（Button、Input、Card 等）都能正确使用新配色
- 兼容 Tailwind CSS 4 的 CSS 变量系统

## 技术栈

- **样式系统**: Tailwind CSS 4 + CSS 自定义属性
- **颜色格式**: HSL（色相 饱和度 亮度）
- **配置文件**: `/Users/liquid/code/shuidiyu/vibe-react-app/src/index.css`

## 实现方式

采用 CSS 变量系统优化配色方案。通过调整 HSL 颜色值中的亮度（Lightness）参数，将过深或过浅的颜色优化到更柔和的区间。这种方法的优势是：

1. 只需修改一处 CSS 文件，全局生效
2. 保持现有的 Tailwind CSS 类名映射
3. 自动适配所有组件
4. 支持亮色/暗色模式自动切换

## 性能考虑

- CSS 变量在浏览器中直接使用，无需额外处理
- 修改仅影响颜色值，不增加运行时开销
- 利用 Tailwind CSS 的优化构建，不增加包体积

## 实现细节

### 亮色模式优化

将以下颜色变量从接近纯黑提升为柔和深灰色：

- `--foreground`: `240 10% 3.9%` → `240 10% 15%`（提升至 15%）
- `--card-foreground`: `240 10% 3.9%` → `240 10% 15%`
- `--popover-foreground`: `240 10% 3.9%` → `240 10% 15%`
- `--primary`: `240 5.9% 10%` → `240 10% 20%`（提升至 20%，保持色相一致）
- `--secondary-foreground`: `240 5.9% 10%` → `240 10% 20%`
- `--accent-foreground`: `240 5.9% 10%` → `240 10% 20%`
- `--ring`: `240 5.9% 10%` → `240 10% 20%`

### 暗色模式优化

将以下颜色变量从纯白调整为柔和浅灰色：

- `--foreground`: `0 0% 98%` → `240 5% 92%`（调整为柔和浅灰）
- `--primary`: `0 0% 98%` → `240 5% 92%`
- `--secondary-foreground`: `0 0% 98%` → `240 5% 92%`
- `--accent-foreground`: `0 0% 98%` → `240 5% 92%`

## 架构设计

项目使用 Tailwind CSS 4 的主题系统，通过 `@theme` 块将 CSS 变量映射到 Tailwind 颜色类：

```
--color-foreground → text-foreground, bg-foreground
--color-primary → bg-primary, text-primary
--color-border → border-border
```

修改 `:root` 和 `@media (prefers-color-scheme: dark)` 中的 CSS 变量即可全局生效。

## 目录结构

```
src/
└── index.css  # [MODIFY] 唯一需要修改的文件，包含完整的主题配色定义
```

## 核心代码结构

无需新的代码结构。仅修改现有 CSS 变量的值：

- 亮色模式修改行：45, 47, 49, 50, 53, 57, 62
- 暗色模式修改行：69, 74, 77, 81

## 设计风格

采用简洁现代的设计风格，优化后的配色系统将提供更舒适的视觉体验。

### 亮色模式

- 背景：纯白（0 0% 100%）
- 主要文字：柔和深灰色（240 10% 15%），避免纯黑的视觉压迫感
- 主按钮：柔和深灰（240 10% 20%），配合高对比度的浅色文字
- 边框：淡灰色（240 5.9% 90%）

### 暗色模式

- 背景：深灰（240 10% 3.9%）
- 主要文字：柔和浅灰色（240 5% 92%），避免纯白的刺眼感
- 主按钮：柔和浅灰（240 5% 92%），配合高对比度的深色文字
- 边框：深灰色（240 3.7% 15.3%）

### 视觉效果

- 保持良好的对比度，确保可访问性（WCAG AA 标准）
- 色彩过渡自然，不破坏现有设计系统
- 提升长时间使用的视觉舒适度
- 统一色相（240 蓝灰色调），确保品牌一致性
