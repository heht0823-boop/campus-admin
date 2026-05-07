import http from '@/utils/request'
import type {
  ActionResult,
  CreateUserResult,
  ResetPasswordResult,
  UserItem,
  UserListParams,
  UserListResult,
  UserPayload,
} from '@/types/admin'
import { compactParams, normalizeListParams } from '@/utils/apiNormalize'

/** 获取用户列表。 */
export function getList(params: UserListParams) {
  return http.get<UserListResult>('/api/admin/users/list', {
    params: compactParams(normalizeListParams(params)),
  })
}

/** 创建用户。 */
export function save(data: UserPayload) {
  return http.post<CreateUserResult, UserPayload>('/api/admin/users/create', data)
}

/** 更新用户。 */
export function update(userId: number, data: Partial<UserPayload>) {
  return http.put<UserItem, Partial<UserPayload>>(`/api/admin/users/${userId}`, data)
}

/** 删除用户。 */
export function deleteItem(userId: number) {
  return http.delete<ActionResult>(`/api/admin/users/${userId}`)
}

/** 重置密码。 */
export function resetPassword(userId: number) {
  return http.put<ResetPasswordResult>(`/api/admin/users/${userId}/reset-password`)
}
