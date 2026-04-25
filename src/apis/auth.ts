import http from '@/utils/request'
import type { LoginPayload, LoginResult } from '@/types/admin'

/** 管理员登录。 */
export function login(data: LoginPayload) {
  return http.post<LoginResult, LoginPayload>('/api/auth/login', data, { requiresAuth: false })
}
