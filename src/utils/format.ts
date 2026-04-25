export function formatDateTime(value?: string) {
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

export function formatCompactNumber(value?: number) {
  if (value == null) return '--'
  return new Intl.NumberFormat('zh-CN').format(value)
}

export function formatPercent(value?: number, fractionDigits = 1) {
  if (value == null || Number.isNaN(value)) return '--'
  return `${value.toFixed(fractionDigits)}%`
}
