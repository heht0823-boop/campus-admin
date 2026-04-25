import http from '@/utils/request'
import type { ActionResult, ClassItem, ClassListParams, ClassListResult, ClassPayload, ResetInviteCodeResult } from '@/types/admin'

/** 获取班级列表。 */
export function getList(params: ClassListParams) {
  return http.get<ClassListResult>('/api/admin/classes/list', { params })
}

/** 创建班级。 */
export function save(data: ClassPayload) {
  return http.post<ClassItem, ClassPayload>('/api/admin/classes/create', data)
}

/** 更新班级。 */
export function update(classId: number, data: Partial<ClassPayload>) {
  return http.put<ClassItem, Partial<ClassPayload>>(`/api/admin/classes/${classId}`, data)
}

/** 获取班级详情。 */
export function getDetail(classId: number) {
  return http.get<ClassItem>(`/api/admin/classes/${classId}`)
}

/** 重置邀请码。 */
export function resetInviteCode(classId: number) {
  return http.put<ResetInviteCodeResult>(`/api/admin/classes/${classId}/reset-invite-code`)
}

/** 解散班级。 */
export function deleteItem(classId: number) {
  return http.delete<ActionResult>(`/api/admin/classes/${classId}`)
}
