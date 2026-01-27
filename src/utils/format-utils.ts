/**
 * @file 格式化工具函数
 * @description 提供数据格式化功能
 */

/**
 * 格式化数字为货币字符串
 * @param value - 数值
 * @param currency - 货币符号 (默认: 'CNY')
 * @returns 格式化的货币字符串
 * @example
 * formatCurrency(1000); // '¥1,000.00'
 */
export const formatCurrency = (value: number, currency: 'CNY' | 'USD' = 'CNY'): string => {
  const symbol = currency === 'USD' ? '$' : '¥';
  return `${symbol}${value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

/**
 * 格式化数字为百分比
 * @param value - 小数值 (0-1)
 * @param decimals - 小数位数 (默认: 2)
 * @returns 百分比字符串
 * @example
 * formatPercent(0.5); // '50.00%'
 * formatPercent(0.123, 1); // '12.3%'
 */
export const formatPercent = (value: number, decimals: number = 2): string => {
  return `${(value * 100).toFixed(decimals)}%`;
};

/**
 * 格式化文件大小
 * @param bytes - 字节数
 * @returns 格式化的文件大小
 * @example
 * formatFileSize(1024); // '1.00 KB'
 * formatFileSize(1048576); // '1.00 MB'
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * 截断字符串
 * @param str - 字符串
 * @param length - 最大长度
 * @param suffix - 后缀 (默认: '...')
 * @returns 截断后的字符串
 * @example
 * truncateString('Hello World', 5); // 'Hello...'
 */
export const truncateString = (str: string, length: number, suffix = '...'): string => {
  if (str.length <= length) return str;
  return str.slice(0, length) + suffix;
};
