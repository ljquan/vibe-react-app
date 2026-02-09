/**
 * LLM Service
 *
 * 应用层 LLM 服务，基于 tuzi-api 客户端封装
 * 专注于应用层业务逻辑，复用 tuzi-api 的基础能力
 */

export * from './types';
export * from './chat';

// 从 tuzi-api 重新导出健康检查相关功能
export {
  type ModelHealthResponse,
  type ModelHealthStatus,
  modelHealthFetcher,
  fetchModelHealthData,
  matchModelHealth,
  buildHealthMap,
  isSupportedApiUrl,
} from '../tuzi-api/health';
