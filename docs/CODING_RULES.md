# 编码规则详解

本文档包含项目开发过程中总结的详细编码规则，包括错误示例、正确示例和原因说明。

> 💡 **提示**: CLAUDE.md 中只包含核心规则摘要，本文档提供完整的规则细节。

## 目录

- [React 组件规范](#react-组件规范)
- [UI 与样式规范](#ui-与样式规范)
- [IndexedDB 与数据持久化](#indexeddb-与数据持久化)
- [异步任务与轮询规范](#异步任务与轮询规范)
- [TypeScript 规范](#typescript-规范)
- [性能优化](#性能优化)

---

## React 组件规范

### 避免在 useEffect 中同步调用 setState

**场景**: 当 useEffect 依赖某个 prop 或 state 变化时需要重置组件状态

**问题**: ESLint 规则 `react-hooks/set-state-in-effect` 会报错，因为同步调用 setState 可能导致级联渲染，影响性能。

❌ **错误示例**:

```typescript
useEffect(() => {
  if (!isCompareMode) {
    setLocalZoom(1);
    setLocalPan(DEFAULT_PAN);
    setRotation(0);
  }
}, [isCompareMode]);
```

✅ **正确示例**:

```typescript
useEffect(() => {
  if (!isCompareMode) {
    // 使用 Promise.resolve() 将 setState 推迟到下一个微任务
    Promise.resolve().then(() => {
      setLocalZoom(1);
      setLocalPan(DEFAULT_PAN);
      setRotation(0);
    });
  }
}, [isCompareMode]);
```

**原因**:

- React 的 useEffect 设计用于同步外部系统（如 DOM 操作、订阅外部数据源）
- 在 effect 中直接调用 setState 会触发额外的渲染周期
- 使用 `Promise.resolve().then()` 将状态更新推迟到微任务队列，避免同步渲染

**替代方案**:

- 考虑将状态派生（derived state）而非存储在 state 中
- 使用 `useLayoutEffect` 如果必须同步更新（谨慎使用）
- 重新设计组件逻辑，避免在 effect 中频繁重置状态

---

### useCallback/useMemo 依赖必须完整

**场景**: 使用 useCallback 包装函数时，函数内部使用了外部变量

❌ **错误示例**:

```typescript
const loadHistory = async () => {
  if (!id) return;
  const data = await historyService.getHistoryDetail(id);
  setHistory(data);
};

useEffect(() => {
  loadHistory();
}, [id]); // ⚠️ Missing dependency: 'loadHistory'
```

✅ **正确示例 1 - 使用 useCallback**:

```typescript
const loadHistory = useCallback(async () => {
  if (!id) return;
  const data = await historyService.getHistoryDetail(id);
  setHistory(data);
}, [id]); // ✅ id 是依赖

useEffect(() => {
  loadHistory();
}, [loadHistory]); // ✅ loadHistory 是稳定的引用
```

✅ **正确示例 2 - 直接在 effect 中定义**:

```typescript
useEffect(() => {
  const loadHistory = async () => {
    if (!id) return;
    const data = await historyService.getHistoryDetail(id);
    setHistory(data);
  };

  loadHistory();
}, [id]);
```

**原因**:

- React Hooks 的闭包机制可能捕获过期的变量
- useCallback 确保函数引用稳定，避免子组件不必要的重新渲染
- 完整的依赖数组保证函数总是使用最新的值

---

### 避免直接使用 item?.url 作为 useEffect 依赖

**场景**: 当对象作为依赖时，每次对象引用变化都会触发 effect

❌ **错误示例**:

```typescript
useEffect(() => {
  // ...重置逻辑
}, [item?.url, isCompareMode]); // ⚠️ item 对象变化会触发不必要的重新运行
```

✅ **正确示例**:

```typescript
// 提取需要的原始值
const itemUrl = item?.url;

useEffect(() => {
  if (!isCompareMode) {
    Promise.resolve().then(() => {
      // ...重置逻辑
    });
  }
}, [itemUrl, isCompareMode]); // ✅ 只依赖字符串值
```

**原因**:

- 对象引用比较会导致过度触发
- 提取原始值（string, number）更高效
- 减少不必要的 effect 执行

---

### 数字输入框的 onChange/onBlur 分离模式

**场景**: 数字输入框需要有默认值，但用户在编辑过程中需要能够自由修改

**问题**: 使用 `Number(e.target.value) || defaultValue` 会导致用户无法正常编辑，因为清空输入框或输入 0 时值会被立即重置。

❌ **错误示例**:

```typescript
<Input
  type="number"
  value={form.duration}
  onChange={(e) =>
    setForm({
      ...form,
      // ❌ 当用户清空输入框时，Number("") = 0，立即重置为默认值
      duration: Number(e.target.value) || defaultDuration,
    })
  }
/>
```

✅ **正确示例**:

```typescript
<Input
  type="number"
  value={form.duration}
  onChange={(e) => {
    const value = e.target.value;
    setForm({
      ...form,
      // ✅ 允许用户自由输入，包括空值
      duration: value === '' ? 0 : Number(value),
    });
  }}
  onBlur={(e) => {
    // ✅ 失去焦点时验证，无效则重置为默认值
    const value = Number(e.target.value);
    if (!value || value <= 0) {
      setForm({
        ...form,
        duration: defaultDuration,
      });
    }
  }}
/>
```

**原因**:

- `Number("") = 0`，而 `0 || defaultValue = defaultValue`
- 用户编辑过程中的中间状态（如清空后准备输入新值）会被错误重置
- 分离 onChange（允许自由输入）和 onBlur（验证重置）可以提供更好的用户体验

**最佳实践**:

1. **onChange**: 只负责更新状态，允许任何输入
2. **onBlur**: 负责验证和修正，在用户完成编辑后执行
3. **提交时**: 也要确保值的有效性

---

## UI 与样式规范

### Tailwind CSS v4 @theme HSL 颜色变量格式

**场景**: 使用 Tailwind CSS v4 的 `@theme` 指令定义颜色变量时，颜色值使用 HSL 格式（如 `240 10% 15%`）

**问题**: 如果直接在 `@theme` 中使用 `var(--color-name)` 引用 HSL 格式的 CSS 变量，颜色不会被正确解析，导致样式不生效。

❌ **错误示例**:

```css
@theme {
  --color-foreground: var(--foreground); /* --foreground: 240 10% 15% */
  --color-primary: var(--primary); /* --primary: 240 10% 20% */
}
```

**表现**: 文字和边框显示为纯黑色，HSL 颜色值未生效。

✅ **正确示例**:

```css
@theme {
  --color-foreground: hsl(var(--foreground)); /* ✅ 使用 hsl() 包装 */
  --color-primary: hsl(var(--primary));
  --color-border: hsl(var(--border));
  /* ... 其他颜色变量 */
}
```

**原因**:

- Tailwind CSS v4 的 `@theme` 指令会直接将值传递给 CSS
- HSL 格式的值（如 `240 10% 15%`）必须用 `hsl()` 函数包装才能被浏览器正确解析
- 如果不包装，浏览器无法识别 `240 10% 15%` 是有效的颜色值

**最佳实践**:

1. **始终使用 `hsl(var(--xxx))` 格式** 在 `@theme` 中定义颜色变量
2. **CSS 变量定义保持 HSL 格式**（如 `--foreground: 240 10% 15%`），便于主题切换时修改变量值
3. **body 样式也使用 `hsl(var())`**：
   ```css
   body {
     background-color: hsl(var(--background));
     color: hsl(var(--foreground));
   }
   ```

---

## IndexedDB 与数据持久化

### IndexedDB 版本升级模式

**场景**: 需要添加新的对象存储（object store）或索引时

**最佳实践**: 使用统一的版本号和完整的 `onupgradeneeded` 处理

✅ **正确示例**:

```typescript
const DB_NAME = 'app-db';
const DB_VERSION = 2; // 增加版本号

class HistoryService {
  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // 创建所有需要的 stores（包括旧的和新的）
        if (!db.objectStoreNames.contains('history')) {
          const historyStore = db.createObjectStore('history', { keyPath: 'id' });
          historyStore.createIndex('timestamp', 'timestamp', { unique: false });
        }

        // 新增的 store
        if (!db.objectStoreNames.contains('favorites')) {
          const favoriteStore = db.createObjectStore('favorites', { keyPath: 'id' });
          favoriteStore.createIndex('timestamp', 'timestamp', { unique: false });
          favoriteStore.createIndex('historyId', 'historyId', { unique: false });
        }
      };

      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };
    });
  }
}
```

**关键点**:

1. **版本号递增**: 每次修改 schema 必须增加版本号
2. **幂等性检查**: 使用 `objectStoreNames.contains()` 检查是否已存在
3. **向后兼容**: 在 `onupgradeneeded` 中创建所有需要的 stores
4. **索引设计**: 为常用查询字段创建索引（如 timestamp, historyId）

---

### 级联删除保证数据一致性

**场景**: 删除主记录时，需要同时删除关联的从记录

❌ **错误示例** - 不删除关联数据:

```typescript
const handleDelete = async (id: string) => {
  await historyService.deleteHistory(id); // ❌ 只删除历史记录，收藏变成孤立数据
  setHistories(histories.filter((h) => h.id !== id));
};
```

✅ **正确示例** - 级联删除:

```typescript
const handleDelete = async (id: string) => {
  try {
    // 先删除主记录
    await historyService.deleteHistory(id);
    // 再删除关联的从记录
    await favoriteService.removeFavoritesByHistoryId(id);

    setHistories(histories.filter((h) => h.id !== id));
    toast.success('删除成功');
  } catch (error) {
    console.error('Failed to delete:', error);
    toast.error('删除失败');
  }
};
```

**原因**:

- 避免孤立数据占用存储空间
- 保持数据库引用完整性
- 提供更好的用户体验

---

### Blob 数据的持久化存储

**场景**: 需要保存图片、视频截图等二进制数据到 IndexedDB

✅ **正确示例** - 保存 Blob URL:

```typescript
interface FavoriteShot {
  id: string;
  thumbnailUrl?: string; // Blob URL (运行时生成)
  thumbnailBlob?: Blob; // 实际的 Blob 数据 (持久化)
}

// 保存时：将 Blob URL 转为 Blob
const handleAddFavorite = async (shot: Shot) => {
  let thumbnailBlob: Blob | undefined;

  if (shot.thumbnailUrl) {
    try {
      const response = await fetch(shot.thumbnailUrl);
      thumbnailBlob = await response.blob();
    } catch (err) {
      console.warn('Failed to convert thumbnail to blob:', err);
    }
  }

  const favorite: FavoriteShot = {
    id: generateId(),
    thumbnailBlob, // ✅ 保存 Blob
  };

  await favoriteService.addFavorite(favorite);
};

// 读取时：从 Blob 创建 URL
async getFavorites(): Promise<FavoriteShotItem[]> {
  const favorites = await this.getAllFromStore();

  return favorites.map(favorite => {
    let thumbnailUrl: string | undefined;

    if (favorite.thumbnailBlob) {
      thumbnailUrl = URL.createObjectURL(favorite.thumbnailBlob); // ✅ 创建临时 URL
    }

    return {
      ...favorite,
      thumbnailUrl,
    };
  });
}
```

**原因**:

- Blob URL (`blob://...`) 是临时的，页面刷新后失效
- 必须保存 Blob 对象本身到 IndexedDB
- 读取时动态创建 Blob URL 用于渲染
- 记得在组件卸载时调用 `URL.revokeObjectURL()` 释放内存

---

### Cache API 不支持 blob scheme

**场景**: 使用 Cache API 缓存图片时，传入 `blob:` URL

❌ **错误示例**:

```typescript
const blobUrl = 'blob:http://localhost:3000/f1aeafd5-3152-4b68-b209...';

const cache = await caches.open('images');
const response = await fetch(blobUrl);
await cache.put(blobUrl, response); // ❌ 报错：Request scheme 'blob' is unsupported
```

✅ **正确示例**:

```typescript
export async function fetchImageWithCache(url: string): Promise<Blob | null> {
  // 处理 data URL
  if (url.startsWith('data:')) {
    return dataUrlToBlob(url);
  }

  // 处理 blob URL - 直接 fetch，不缓存
  if (url.startsWith('blob:')) {
    const response = await fetch(url);
    return response.ok ? await response.blob() : null;
  }

  // 处理 http/https URL - 使用 Cache API
  const cache = await caches.open('images');
  const cached = await cache.match(url);
  if (cached) return cached.blob();

  const response = await fetch(url);
  if (response.ok) {
    await cache.put(url, response.clone());
    return response.blob();
  }
  return null;
}
```

**原因**:

- Cache API 仅支持 `http:` 和 `https:` scheme
- `blob:` URL 是本地临时 URL，无需缓存
- `data:` URL 同样不支持，需转换为 Blob 处理

---

## 异步任务与轮询规范

### 长时间异步任务需要保存任务 ID

**场景**: 调用 API 创建长时间运行的任务（如视频生成），需要轮询状态直到完成

❌ **错误示例**:

```typescript
const generateVideo = async (task: VideoTask) => {
  const result = await videoService.generateVideo(params); // 内部提交并轮询
  // 如果页面刷新，任务状态丢失，无法恢复
};
```

✅ **正确示例**:

```typescript
// 1. 分离提交和轮询
interface VideoTask {
  id: string;
  jobId?: string; // ✅ 保存 API 返回的任务 ID
  status: 'pending' | 'generating' | 'completed' | 'failed';
}

// 2. 提交后立即保存 jobId
const generateVideo = async (taskId: string, task: VideoTask) => {
  // Step 1: 提交任务，获取 jobId
  const { jobId } = await videoService.submitJob(params);

  // Step 2: 立即保存 jobId 到持久化存储
  const taskWithJobId = { ...task, jobId, progress: 5 };
  await db.updateTask(taskWithJobId);

  // Step 3: 开始轮询
  await pollVideoJob(taskId, taskWithJobId);
};

// 3. 页面加载时恢复轮询
useEffect(() => {
  loadTasks().then((tasks) => {
    const generatingTasks = tasks.filter((t) => t.status === 'generating' && t.jobId);
    for (const task of generatingTasks) {
      resumePollForTask(task); // 使用保存的 jobId 恢复轮询
    }

    // 处理没有 jobId 的遗留任务
    const legacyTasks = tasks.filter((t) => t.status === 'generating' && !t.jobId);
    for (const task of legacyTasks) {
      markTaskAsFailed(task, '任务状态丢失，请重新生成');
    }
  });
}, []);
```

**原因**:

- 长时间任务可能需要数分钟
- 用户可能刷新页面或关闭浏览器
- 没有保存任务 ID，无法查询后端任务状态
- 任务提交成功后应**立即**保存 ID

---

### IndexedDB 操作：add() vs put()

**场景**: 向 IndexedDB 保存或更新记录

❌ **错误示例** - 重试时用 add() 导致失败:

```typescript
const handleRetryTask = (task: Task) => {
  // 重用原任务 ID，但用 add() 会失败（主键已存在）
  db.add(task); // ❌ 报错：Duplicate key
};
```

✅ **正确示例** - 根据操作选择方法:

```typescript
// 新增任务
const newTask = { id: generateId(), ...params };
await db.add(newTask); // ✅ 添加新记录

// 更新现有任务
const updatedTask = { ...oldTask, status: 'retrying', progress: 0 };
await db.put(updatedTask); // ✅ 添加或更新
```

**原因**:

- `add()` - 只能添加新记录，若主键已存在则失败
- `put()` - 可以添加新记录或更新现有记录（upsert）
- 重试时重用原任务 ID，必须用 `put()` 来更新

---

## TypeScript 规范

### 避免使用未使用的变量

**场景**: 声明了变量但从未使用

❌ **错误示例**:

```typescript
const extractFrames = async (videoFile: Blob) => {
  const frames: Blob[] = [];
  let currentIndex = 0;
  let completedCount = 0; // ❌ 从未使用

  // ...提取逻辑
  return frames;
};
```

✅ **正确示例**:

```typescript
const extractFrames = async (videoFile: Blob) => {
  const frames: Blob[] = [];
  let currentIndex = 0;
  // ✅ 移除未使用的变量

  // ...提取逻辑
  return frames;
};
```

**或者使用 \_ 前缀标记为有意忽略**:

```typescript
try {
  // 某些操作
} catch (_error) {
  // ✅ _error 表示有意忽略错误对象
  return false;
}
```

---

### 避免空接口定义

**场景**: 接口只是扩展另一个接口但没有添加新属性

❌ **错误示例**:

```typescript
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}
```

✅ **正确示例 1 - 添加属性**:

```typescript
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}
```

✅ **正确示例 2 - 使用 type alias**:

```typescript
export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;
```

---

## 性能优化

### 组件 Props 传递优化

**场景**: 父组件向子组件传递必要的数据

**最佳实践**: 只传递子组件需要的具体字段，而非整个对象

❌ **可能的性能问题**:

```typescript
// 父组件
<ScriptTable data={analysisData} />

// ScriptTable 内部 - 可能包含很多不必要的数据
```

✅ **优化示例**:

```typescript
// 父组件 - 提取需要的数据
<ScriptTable
  shots={analysisData.shots}
  historyId={history.id}
  videoName={history.videoName}
/>
```

---

### 大列表渲染优化

**场景**: 渲染大量收藏项或历史记录

**建议**:

1. 使用虚拟滚动（如 `react-window`）
2. 实现分页或懒加载
3. 使用 `React.memo` 避免不必要的重渲染

```typescript
// 收藏项组件使用 memo
const FavoriteCard = React.memo(({ favorite, onRemove }: Props) => {
  return <Card>{/* ...卡片内容 */}</Card>;
});
```

---

### 视频预览优化

**场景**: 显示视频缩略图或视频预览

**问题 1**: 使用 `<video>` 标签显示缩略图，导致加载慢且资源浪费

❌ **错误示例**:

```typescript
{
  isVideo && <video src={item.url} className="thumbnail" preload="metadata" />;
}
```

✅ **正确示例**:

```typescript
const thumbnailUrl = isVideo && item.poster ? item.poster : item.url;

<img src={thumbnailUrl} alt={item.title} className="thumbnail" loading="lazy" />;
{
  isVideo && <PlayIcon className="video-icon" />;
}
```

**问题 2**: 视频加载时没有预览图，显示黑屏

✅ **正确示例**:

```typescript
<video
  src={videoUrl}
  poster={thumbnailUrl} // 加载期间显示的预览图
  autoPlay
  loop
  preload="auto"
  onLoadedData={() => setIsLoading(false)}
  onError={() => setHasError(true)}
/>
```

---

## 最佳实践总结

### ✅ DO (推荐做法)

1. ✅ 使用 TypeScript 严格模式，避免 `any` 类型
2. ✅ 为 IndexedDB 操作提供完整的错误处理
3. ✅ 使用 `useCallback` 和 `useMemo` 优化性能
4. ✅ 实现级联删除保证数据一致性
5. ✅ 将 Blob 对象存储到 IndexedDB，而非 Blob URL
6. ✅ 使用 Promise 微任务避免 useEffect 中的同步 setState
7. ✅ 提供用户友好的错误提示（Sonner toast）

### ❌ DON'T (避免做法)

1. ❌ 不要在 useEffect 中同步调用 setState
2. ❌ 不要忘记级联删除关联数据
3. ❌ 不要保存 Blob URL 到数据库
4. ❌ 不要使用不完整的 useCallback 依赖
5. ❌ 不要保留未使用的变量和导入
6. ❌ 不要定义空接口（使用 type alias）
7. ❌ 不要在循环中创建新的函数或对象

---

## 参考资源

- [React Hooks 最佳实践](https://react.dev/learn/you-might-not-need-an-effect)
- [IndexedDB API 文档](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API)
- [TypeScript 严格模式配置](https://www.typescriptlang.org/tsconfig#strict)
- [ESLint React Hooks 规则](https://github.com/facebook/react/tree/main/packages/eslint-plugin-react-hooks)

---

**文档维护**: 本文档会随着项目开发持续更新。发现新的模式或问题时，请及时添加到对应章节。
