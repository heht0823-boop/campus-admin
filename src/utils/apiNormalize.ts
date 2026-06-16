import type { PaginatedResult } from '@/types/common'

export type ApiRecord = Record<string, unknown>

/** 判断未知值是否为普通对象，供后端响应归一化时安全取值。 */
export function isRecord(value: unknown): value is ApiRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** 按多个候选字段名取第一个有效值，用于兼容后端字段命名差异。 */
export function pick<T = unknown>(source: unknown, keys: string[], fallback?: T): T {
  if (!isRecord(source)) {
    return fallback as T
  }

  for (const key of keys) {
    const value = source[key]

    if (value !== undefined && value !== null) {
      return value as T
    }
  }

  return fallback as T
}

/** 将未知值转换为数字；无法转换时返回兜底值。 */
export function toNumber(value: unknown, fallback = 0) {
  const nextValue = Number(value)
  return Number.isFinite(nextValue) ? nextValue : fallback
}

/** 转为可选数字，空值和非法数字统一视为 undefined。 */
export function toOptionalNumber(value: unknown) {
  if (value === undefined || value === null || value === '') {
    return undefined
  }

  const nextValue = Number(value)
  return Number.isFinite(nextValue) ? nextValue : undefined
}

/** 转为字符串，null/undefined 使用兜底值。 */
export function toStringValue(value: unknown, fallback = '') {
  if (value === undefined || value === null) {
    return fallback
  }

  return String(value)
}

/** 转为可选字符串，接口空值不落入页面展示字段。 */
export function toOptionalString(value: unknown) {
  if (value === undefined || value === null || value === '') {
    return undefined
  }

  return String(value)
}

/** 统一后端可能出现的文本状态和数字状态。 */
export function normalizeStatus(value: unknown, fallback = 1) {
  if (typeof value === 'string') {
    const normalized = value.toLowerCase()

    if (['enabled', 'active', 'normal', 'published', 'valid', '1', 'true'].includes(normalized)) {
      return 1
    }

    if (
      ['disabled', 'inactive', 'deleted', 'offline', 'invalid', '0', 'false'].includes(normalized)
    ) {
      return 0
    }
  }

  return toNumber(value, fallback)
}

/** 列表入参归一化预留点，保持 API 层调用语义一致。 */
export function normalizeListParams<T extends { page?: number; pageSize?: number }>(params: T): T {
  return params
}

/** 兼容多种分页响应结构，并对列表项逐条做领域模型归一化。 */
export function normalizePagination<T>(
  payload: unknown,
  normalizeItem: (item: unknown) => T,
  fallbackPage: number,
  fallbackSize: number,
): PaginatedResult<T> {
  const rows = Array.isArray(payload)
    ? payload
    : pick<unknown[]>(payload, ['list', 'records', 'rows', 'items', 'content', 'data'], [])
  const page = toNumber(
    pick(payload, ['page', 'current', 'currentPage', 'pageNum'], fallbackPage),
    fallbackPage,
  )
  const pageSize = toNumber(
    pick(payload, ['pageSize', 'size', 'limit'], fallbackSize),
    fallbackSize,
  )

  return {
    list: Array.isArray(rows) ? rows.map(normalizeItem) : [],
    total: toNumber(
      pick(payload, ['total', 'totalCount', 'count'], Array.isArray(rows) ? rows.length : 0),
    ),
    page,
    pageSize,
  }
}

/** 标准化增删改类接口的成功状态和提示文案。 */
export function normalizeActionMessage(payload: unknown, fallback: string) {
  return {
    success: Boolean(pick(payload, ['success'], true)),
    message: toStringValue(pick(payload, ['message', 'msg'], fallback), fallback),
  }
}

/** 移除 undefined、null 和空字符串，避免把无效筛选条件传给后端。 */
export function compactParams<T extends object>(params: T) {
  return Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && value !== '',
    ),
  )
}
