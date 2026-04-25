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
export function getClassStatistics() {
  return http.get<ClassStatistics>('/api/admin/statistics/class')
}

/** 获取课程统计。 */
export function getCourseStatistics() {
  return http.get<CourseStatistics>('/api/admin/statistics/course')
}

/** 获取成绩统计。 */
export function getScoreStatistics() {
  return http.get<ScoreStatistics>('/api/admin/statistics/score')
}

/** 获取校园卡统计。 */
export function getCardStatistics() {
  return http.get<CardStatistics>('/api/admin/statistics/card')
}
