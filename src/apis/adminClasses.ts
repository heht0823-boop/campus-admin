import http from '@/utils/request'
import type {
  ActionResult,
  ClassItem,
  ClassListParams,
  ClassListResult,
  ClassPayload,
  ResetInviteCodeResult,
} from '@/types/admin'
import { compactParams, normalizeListParams } from '@/utils/apiNormalize'

function appendIfPresent(formData: FormData, key: string, value: unknown) {
  if (value === undefined || value === null || value === '') {
    return
  }

  if (value instanceof File) {
    formData.append(key, value)
    return
  }

  formData.append(key, String(value))
}

function toClassFormData(data: Partial<ClassPayload>) {
  const formData = new FormData()

  appendIfPresent(formData, 'name', data.name)
  appendIfPresent(formData, 'major', data.major)
  appendIfPresent(formData, 'semester', data.semester)
  appendIfPresent(formData, 'college', data.college)
  appendIfPresent(formData, 'teacherId', data.teacherId)
  appendIfPresent(formData, 'teacherUserId', data.teacherUserId)
  appendIfPresent(formData, 'useLimit', data.useLimit)
  appendIfPresent(formData, 'expireTime', data.expireTime)
  appendIfPresent(formData, 'status', data.status)

  if (data.avatarFile) {
    appendIfPresent(formData, 'avatar', data.avatarFile)
    appendIfPresent(formData, 'file', data.avatarFile)
  } else {
    appendIfPresent(formData, 'avatar', data.avatar)
  }

  return formData
}

/** 获取班级列表。 */
export function getList(params: ClassListParams) {
  return http.get<ClassListResult>('/api/admin/classes/list', {
    params: compactParams(normalizeListParams(params)),
  })
}

/** 创建班级。 */
export function save(data: ClassPayload) {
  return http.post<ClassItem, FormData>('/api/admin/classes/create', toClassFormData(data))
}

/** 更新班级。 */
export function update(classId: number, data: Partial<ClassPayload>) {
  return http.put<ClassItem, FormData>(`/api/admin/classes/${classId}`, toClassFormData(data))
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
