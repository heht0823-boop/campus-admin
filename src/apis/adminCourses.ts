import http from '@/utils/request'
import type {
  ActionResult,
  CourseItem,
  CourseListParams,
  CourseListResult,
  CoursePayload,
} from '@/types/admin'
import { compactParams, normalizeListParams } from '@/utils/apiNormalize'

/** 获取课程列表。 */
export function getList(params: CourseListParams) {
  return http.get<CourseListResult>('/api/admin/courses/list', {
    params: compactParams(normalizeListParams(params)),
  })
}

/** 创建课程。 */
export function save(data: CoursePayload) {
  return http.post<CourseItem, CoursePayload>('/api/admin/courses/create', data)
}

/** 更新课程。 */
export function update(courseId: number, data: Partial<CoursePayload>) {
  return http.put<CourseItem, Partial<CoursePayload>>(`/api/admin/courses/${courseId}`, data)
}

/** 获取课程详情。 */
export function getDetail(courseId: number) {
  return http.get<CourseItem>(`/api/admin/courses/${courseId}`)
}

/** 删除课程。 */
export function deleteItem(courseId: number) {
  return http.delete<ActionResult>(`/api/admin/courses/${courseId}`)
}
