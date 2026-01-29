/**
 * 模型健康状态徽章组件
 *
 * 显示模型的实时健康状态
 * 固定大小的彩色信号条，hover 显示状态文字
 */

import React from 'react';
import { useModelHealthContext } from '@/contexts/ModelHealthContext';

export interface ModelHealthBadgeProps {
  /** 模型 ID */
  modelId: string;
  /** 自定义类名 */
  className?: string;
}

/**
 * 模型健康状态徽章
 */
export const ModelHealthBadge: React.FC<ModelHealthBadgeProps> = ({ modelId, className = '' }) => {
  const { shouldShowHealth, getHealthStatus } = useModelHealthContext();

  // 如果不应该显示健康状态，返回 null
  if (!shouldShowHealth) {
    return null;
  }

  const status = getHealthStatus(modelId);

  // 如果没有该模型的健康数据，不显示
  if (!status) {
    return null;
  }

  const { statusLabel, errorRate } = status;

  // 计算信号格数 (0-3格) 和 颜色
  // errorRate 是 0-100
  let bars = 3;
  let barColor = '#10B981'; // 默认绿色

  if (errorRate > 80) {
    bars = 1;
    barColor = '#991B1B'; // 深红色
  } else if (errorRate > 50) {
    bars = 1;
    barColor = '#EF4444'; // 红色
  } else if (errorRate > 20) {
    bars = 2;
    barColor = '#C2410C'; // 深橙色
  } else if (errorRate >= 1) {
    bars = 2;
    barColor = '#F97316'; // 浅橙色
  } else {
    bars = 3;
    barColor = '#10B981'; // 绿色 (0 或 接近 0)
  }

  const tooltipContent = errorRate > 0 ? `${statusLabel} (拥挤度：${errorRate}%)` : statusLabel;

  return (
    <div
      className={`inline-flex items-end gap-[1.5px] h-[10px] px-[2px] cursor-help shrink-0 ${className}`}
      title={tooltipContent}
    >
      <div
        className={`w-[2.5px] rounded-[0.5px] transition-all duration-200 ease-in-out h-[40%] ${bars >= 1 ? '' : 'bg-gray-200'}`}
        style={{ backgroundColor: bars >= 1 ? barColor : undefined }}
      />
      <div
        className={`w-[2.5px] rounded-[0.5px] transition-all duration-200 ease-in-out h-[70%] ${bars >= 2 ? '' : 'bg-gray-200'}`}
        style={{ backgroundColor: bars >= 2 ? barColor : undefined }}
      />
      <div
        className={`w-[2.5px] rounded-[0.5px] transition-all duration-200 ease-in-out h-full ${bars >= 3 ? '' : 'bg-gray-200'}`}
        style={{ backgroundColor: bars >= 3 ? barColor : undefined }}
      />
    </div>
  );
};

export default ModelHealthBadge;
