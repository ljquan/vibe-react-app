/**
 * useClickOutside Hook - 点击外部检测
 *
 * 参考自 translate 项目，支持 Shadow DOM 环境。
 * 用于检测点击是否在元素外部，常用于关闭弹窗/菜单。
 *
 * @example
 * ```typescript
 * const ref = useRef<HTMLDivElement>(null);
 * useClickOutside([ref], () => {
 *   setOpen(false);
 * });
 * ```
 */

import { RefObject, useEffect, useCallback } from 'react';

export interface UseClickOutsideOptions {
  /** 是否启用点击检测 */
  enabled?: boolean;
  /** 事件监听的目标（默认为 document） */
  target?: Document | Window;
  /** 是否使用事件捕获 */
  capture?: boolean;
  /** 排除的元素选择器 */
  excludeSelectors?: string[];
}

/**
 * 点击外部检测 Hook
 *
 * @param refs 需要检测的元素引用数组
 * @param handler 点击外部时的回调函数
 * @param options 配置选项
 *
 * @example
 * const dialogRef = useRef<HTMLDivElement>(null);
 * const triggerRef = useRef<HTMLButtonElement>(null);
 *
 * useClickOutside([dialogRef, triggerRef], () => {
 *   console.log('Clicked outside dialog');
 * });
 */
export function useClickOutside(
  refs: RefObject<HTMLElement>[],
  handler: () => void,
  options: UseClickOutsideOptions = {}
): void {
  const {
    enabled = true,
    target = document,
    capture = false,
    excludeSelectors = [],
  } = options;

  const handleClickOutside = useCallback(
    (event: Event) => {
      if (!enabled) {
        return;
      }

      // 使用 composedPath 穿透 Shadow DOM
      const path = event.composedPath();

      // 检查是否在任何一个 ref 内部
      const isInside = refs.some((ref) => {
        if (!ref.current) {
          return false;
        }
        // 检查是否是 ref 本身或其子元素
        return path.includes(ref.current as Node);
      });

      if (isInside) {
        return;
      }

      // 检查是否在排除的选择器内
      if (excludeSelectors.length > 0) {
        const eventTarget = event.target as HTMLElement;
        const isInExcluded = excludeSelectors.some((selector) => {
          try {
            return eventTarget?.closest(selector);
          } catch {
            return false;
          }
        });

        if (isInExcluded) {
          return;
        }
      }

      handler();
    },
    [refs, handler, enabled, excludeSelectors]
  );

  useEffect(() => {
    if (!enabled) {
      return;
    }

    // 使用 mousedown 而不是 click，以便更早捕获
    target.addEventListener('mousedown', handleClickOutside, capture);

    return () => {
      target.removeEventListener('mousedown', handleClickOutside, capture);
    };
  }, [handleClickOutside, enabled, target, capture]);
}

/**
 * useClickOutside 的简化版本（单个元素）
 */
export function useClickOutsideElement(
  ref: RefObject<HTMLElement>,
  handler: () => void,
  options?: UseClickOutsideOptions
): void {
  useClickOutside([ref], handler, options);
}

/**
 * useEscapeKey - ESC 键检测（常与 useClickOutside 配合）
 *
 * @example
 * useEscapeKey(() => {
 *   setOpen(false);
 * });
 */
export function useEscapeKey(
  handler: () => void,
  options: Omit<UseClickOutsideOptions, 'target'> = {}
): void {
  const { enabled = true } = options;

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handler();
      }
    };

    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [handler, enabled]);
}

/**
 * 组合 Hook - 点击外部或 ESC 键关闭
 */
export function useClickOutsideOrEscape(
  refs: RefObject<HTMLElement>[],
  handler: () => void,
  options: UseClickOutsideOptions = {}
): void {
  useClickOutside(refs, handler, options);
  useEscapeKey(handler, { enabled: options.enabled });
}
