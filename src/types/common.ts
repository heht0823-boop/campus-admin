export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export interface ApiEnvelope<T> {
  code: number
  msg: string
  data: T
}

export type QueryValue = string | number | boolean | undefined | null

export interface PaginatedResult<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
  size?: number
  records?: T[]
  rows?: T[]
}

export interface ListQuery {
  page: number
  pageSize: number
  keyword?: string
}

export interface RequestOptions {
  url: string
  method?: HttpMethod
  params?: Record<string, QueryValue> | object
  data?: unknown
  headers?: Record<string, string>
  auth?: boolean
}
