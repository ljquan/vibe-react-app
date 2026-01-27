/**
 * @file 计数器 Hook
 * @description 提供基础的计数功能
 */

import { useState, useCallback } from 'react';

interface UseCounterReturn {
  readonly count: number;
  readonly increment: () => void;
  readonly decrement: () => void;
  readonly reset: () => void;
}

/**
 * 计数器 Hook
 * @param initialValue - 初始值 (默认: 0)
 * @returns 计数状态和操作函数
 * @example
 * const { count, increment, decrement, reset } = useCounter(10);
 */
export const useCounter = (initialValue: number = 0): UseCounterReturn => {
  const [count, setCount] = useState(initialValue);

  const increment = useCallback(() => {
    setCount((c) => c + 1);
  }, []);

  const decrement = useCallback(() => {
    setCount((c) => c - 1);
  }, []);

  const reset = useCallback(() => {
    setCount(initialValue);
  }, [initialValue]);

  return { count, increment, decrement, reset };
};
