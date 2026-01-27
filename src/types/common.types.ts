/**
 * @file 通用类型定义
 * @description 项目全局使用的通用类型
 */

export interface ApiResponse<T> {
  readonly code: number;
  readonly message: string;
  readonly data: T;
}

export interface PaginatedResponse<T> {
  readonly total: number;
  readonly page: number;
  readonly pageSize: number;
  readonly items: T[];
}

export interface LoadingState {
  readonly isLoading: boolean;
  readonly error: Error | null;
}

export type Status = 'pending' | 'success' | 'error' | 'idle';

export interface RequestState<T> {
  readonly data: T | null;
  readonly status: Status;
  readonly error: Error | null;
}
