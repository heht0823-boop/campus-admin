import type { PaginatedResult, QueryValue } from '@/types/common'

export type ApiRecord = Record<string, unknown>

export function isRecord(value: unknown): value is ApiRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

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

export function toNumber(value: unknown, fallback = 0) {
  const nextValue = Number(value)
  return Number.isFinite(nextValue) ? nextValue : fallback
}

export function toOptionalNumber(value: unknown) {
  if (value === undefined || value === null || value === '') {
    return undefined
  }

  const nextValue = Number(value)
  return Number.isFinite(nextValue) ? nextValue : undefined
}

export function toStringValue(value: unknown, fallback = '') {
  if (value === undefined || value === null) {
    return fallback
  }

  return String(value)
}

export function toOptionalString(value: unknown) {
  if (value === undefined || value === null || value === '') {
    return undefined
  }

  return String(value)
}

export function normalizeStatus(value: unknown, fallback = 1) {
  if (typeof value === 'string') {
    const normalized = value.toLowerCase()

    if (['enabled', 'active', 'normal', 'published', 'valid', '1', 'true'].includes(normalized)) {
      return 1
    }

    if (['disabled', 'inactive', 'deleted', 'offline', 'invalid', '0', 'false'].includes(normalized)) {
      return 0
    }
  }

  return toNumber(value, fallback)
}

export function normalizeListParams<T extends { page: number; pageSize: number }>(
  params: T,
): Omit<T, 'pageSize'> & { size: number; pageSize: number } {
  return {
    ...params,
    size: params.pageSize,
    pageSize: params.pageSize,
  }
}

export function normalizePagination<T>(
  payload: unknown,
  normalizeItem: (item: unknown) => T,
  fallbackPage: number,
  fallbackSize: number,
): PaginatedResult<T> {
  const rows = pick<unknown[]>(payload, ['list', 'records', 'rows', 'items', 'content', 'data'], [])
  const page = toNumber(pick(payload, ['page', 'current', 'currentPage', 'pageNum'], fallbackPage), fallbackPage)
  const pageSize = toNumber(pick(payload, ['pageSize', 'size', 'limit'], fallbackSize), fallbackSize)

  return {
    list: Array.isArray(rows) ? rows.map(normalizeItem) : [],
    total: toNumber(pick(payload, ['total', 'totalCount', 'count'], Array.isArray(rows) ? rows.length : 0)),
    page,
    pageSize,
  }
}

export function normalizeActionMessage(payload: unknown, fallback: string) {
  return {
    success: Boolean(pick(payload, ['success'], true)),
    message: toStringValue(pick(payload, ['message', 'msg'], fallback), fallback),
  }
}

export function compactParams(params: Record<string, QueryValue>) {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== ''),
  )
}
