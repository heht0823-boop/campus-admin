import axios, { AxiosError, type AxiosRequestConfig } from 'axios'
import type { ApiEnvelope } from '@/types/common'
import { clearStoredUser, clearToken, getToken } from './storage'

export class ApiError extends Error {
  code: number
  details?: unknown

  constructor(message: string, code = 500, details?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.details = details
  }
}

export interface AppRequestConfig extends AxiosRequestConfig {
  requiresAuth?: boolean
}

function isFormDataPayload(data: unknown): data is FormData {
  return typeof FormData !== 'undefined' && data instanceof FormData
}

function redirectToLogin(reason?: 'forbidden') {
  clearToken()
  clearStoredUser()

  const search = reason ? `?reason=${reason}` : ''
  if (window.location.pathname !== '/login' || window.location.search !== search) {
    window.location.href = `/login${search}`
  }
}

function buildConfig(config?: AppRequestConfig, data?: unknown): AxiosRequestConfig {
  const nextConfig: AxiosRequestConfig = { ...(config ?? {}) }
  const token = getToken()
  const requiresAuth = config?.requiresAuth !== false

  delete (nextConfig as AppRequestConfig).requiresAuth

  if (isFormDataPayload(data)) {
    nextConfig.headers = { ...(nextConfig.headers ?? {}) }
    delete (nextConfig.headers as Record<string, unknown>)['Content-Type']
  }

  if (requiresAuth && token) {
    nextConfig.headers = {
      ...(nextConfig.headers ?? {}),
      Authorization: `Bearer ${token}`,
    }
  }

  return nextConfig
}

function unwrapResponse<T>(payload: ApiEnvelope<T> | null | undefined) {
  if (!payload || ![0, 200].includes(payload.code)) {
    throw new ApiError(payload?.msg ?? '请求失败，请稍后重试', payload?.code ?? 500, payload)
  }

  return payload.data
}

function handleRequestError(error: unknown): never {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<ApiEnvelope<unknown>>
    const status = axiosError.response?.status
    const payload = axiosError.response?.data

    if (status === 401 || status === 403) {
      redirectToLogin(status === 403 ? 'forbidden' : undefined)
      throw new ApiError(
        payload?.msg ?? (status === 403 ? '当前账号无管理员权限' : '登录已失效，请重新登录'),
        status,
        payload,
      )
    }

    throw new ApiError(
      payload?.msg ?? axiosError.message ?? '请求失败，请稍后重试',
      payload?.code ?? status ?? 500,
      payload ?? axiosError,
    )
  }

  throw new ApiError('请求失败，请稍后重试')
}

const instance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000',
  timeout: 15000,
})

interface HttpClient {
  get<T>(url: string, config?: AppRequestConfig): Promise<T>
  post<T, D = unknown>(url: string, data?: D, config?: AppRequestConfig): Promise<T>
  put<T, D = unknown>(url: string, data?: D, config?: AppRequestConfig): Promise<T>
  patch<T, D = unknown>(url: string, data?: D, config?: AppRequestConfig): Promise<T>
  delete<T>(url: string, config?: AppRequestConfig): Promise<T>
}

const http: HttpClient = {
  async get<T>(url: string, config?: AppRequestConfig) {
    try {
      const response = await instance.get<ApiEnvelope<T>>(url, buildConfig(config))
      return unwrapResponse(response.data)
    } catch (error) {
      return handleRequestError(error)
    }
  },
  async post<T, D = unknown>(url: string, data?: D, config?: AppRequestConfig) {
    try {
      const response = await instance.post<ApiEnvelope<T>>(url, data, buildConfig(config, data))
      return unwrapResponse(response.data)
    } catch (error) {
      return handleRequestError(error)
    }
  },
  async put<T, D = unknown>(url: string, data?: D, config?: AppRequestConfig) {
    try {
      const response = await instance.put<ApiEnvelope<T>>(url, data, buildConfig(config, data))
      return unwrapResponse(response.data)
    } catch (error) {
      return handleRequestError(error)
    }
  },
  async patch<T, D = unknown>(url: string, data?: D, config?: AppRequestConfig) {
    try {
      const response = await instance.patch<ApiEnvelope<T>>(url, data, buildConfig(config, data))
      return unwrapResponse(response.data)
    } catch (error) {
      return handleRequestError(error)
    }
  },
  async delete<T>(url: string, config?: AppRequestConfig) {
    try {
      const response = await instance.delete<ApiEnvelope<T>>(url, buildConfig(config))
      return unwrapResponse(response.data)
    } catch (error) {
      return handleRequestError(error)
    }
  },
}

export default http
