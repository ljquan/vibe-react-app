/**
 * @file 日期处理工具函数
 * @description 提供日期格式化和转换功能
 */

/**
 * 格式化日期为 YYYY-MM-DD HH:mm:ss
 * @param date - 日期对象
 * @param format - 格式字符串 (默认: 'YYYY-MM-DD HH:mm:ss')
 * @returns 格式化后的日期字符串
 * @example
 * formatDate(new Date()); // '2024-01-27 10:30:45'
 * formatDate(new Date(), 'YYYY-MM-DD'); // '2024-01-27'
 */
export const formatDate = (
  date: Date,
  format: string = 'YYYY-MM-DD HH:mm:ss'
): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');

  return format
    .replace('YYYY', String(year))
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds);
};

/**
 * 计算两个日期之间的天数差
 * @param date1 - 第一个日期
 * @param date2 - 第二个日期
 * @returns 天数差（如果 date1 > date2 为正数）
 */
export const daysBetween = (date1: Date, date2: Date): number => {
  const ms = date1.getTime() - date2.getTime();
  return Math.floor(ms / (1000 * 60 * 60 * 24));
};

/**
 * 检查日期是否是今天
 * @param date - 要检查的日期
 * @returns 是否是今天
 */
export const isToday = (date: Date): boolean => {
  const today = new Date();
  return date.toDateString() === today.toDateString();
};
