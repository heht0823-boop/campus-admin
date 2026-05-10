import http from '@/utils/request'
import type {
  CardStatistics,
  ClassStatistics,
  CourseStatistics,
  ScoreStatistics,
  UserStatistics,
} from '@/types/admin'

/** 获取用户统计。 */
export function getUserStatistics() {
  return http.get<UserStatistics>('/api/admin/statistics/user')
}

/** 获取班级统计。 */
export function getClassStatistics(params?: { page?: number; pageSize?: number }) {
  return http.get<ClassStatistics>('/api/admin/statistics/class', { params })
}

/** 获取课程统计。 */
export function getCourseStatistics(params?: { page?: number; pageSize?: number }) {
  return http.get<CourseStatistics>('/api/admin/statistics/course', { params })
}

/** 获取成绩统计。 */
export function getScoreStatistics() {
  return http.get<ScoreStatistics>('/api/admin/statistics/score')
}

/** 获取校园卡统计。 */
export function getCardStatistics() {
  return http.get<CardStatistics>('/api/admin/statistics/card')
}
