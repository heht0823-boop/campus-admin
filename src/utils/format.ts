export function formatDateTime(value?: string) {
  // 空值用占位符展示，避免页面上出现 undefined/null。
  if (!value) return '--'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

/** 用中文数字格式展示计数类指标。 */
export function formatCompactNumber(value?: number) {
  if (value == null) return '--'
  return new Intl.NumberFormat('zh-CN').format(value)
}

/** 将小数比例格式化为百分比文本。 */
export function formatPercent(value?: number, fractionDigits = 1) {
  if (value == null || Number.isNaN(value)) return '--'
  return `${value.toFixed(fractionDigits)}%`
}
