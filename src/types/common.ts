export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

/** 后端统一响应壳。 */
export interface ApiEnvelope<T> {
  code: number
  msg: string
  data: T
}

/** 查询参数允许的基础值类型。 */
export type QueryValue = string | number | boolean | undefined | null

/** 标准分页结果，Store 层统一消费该结构。 */
export interface PaginatedResult<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
  size?: number
  records?: T[]
  rows?: T[]
}

/** 基础列表查询参数。 */
export interface ListQuery {
  page: number
  pageSize: number
  keyword?: string
}

/** 请求扩展选项。 */
export interface RequestOptions {
  url: string
  method?: HttpMethod
  params?: Record<string, QueryValue> | object
  data?: unknown
  headers?: Record<string, string>
  auth?: boolean
}
