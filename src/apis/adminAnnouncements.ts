import http from '@/utils/request'
import type {
  ActionResult,
  AnnouncementItem,
  AnnouncementListParams,
  AnnouncementListResult,
  AnnouncementPayload,
} from '@/types/admin'
import { compactParams, normalizeListParams } from '@/utils/apiNormalize'

/** 获取公告列表。 */
export function getList(params: AnnouncementListParams) {
  return http.get<AnnouncementListResult>('/api/admin/announcements/list', {
    params: compactParams(normalizeListParams(params)),
  })
}

/** 创建公告。 */
export function save(data: AnnouncementPayload) {
  return http.post<AnnouncementItem, AnnouncementPayload>('/api/admin/announcements/create', data)
}

/** 更新公告。 */
export function update(announcementId: number, data: Partial<AnnouncementPayload>) {
  return http.put<AnnouncementItem, Partial<AnnouncementPayload>>(
    `/api/admin/announcements/${announcementId}`,
    data,
  )
}

/** 获取公告详情。 */
export function getDetail(announcementId: number) {
  return http.get<AnnouncementItem>(`/api/admin/announcements/${announcementId}`)
}

/** 下架公告。 */
export function deleteItem(announcementId: number) {
  return http.delete<ActionResult>(`/api/admin/announcements/${announcementId}`)
}
