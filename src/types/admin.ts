import type { PaginatedResult } from './common'

export const roleLabelMap: Record<number, string> = {
  1: '学生',
  2: '老师',
  3: '管理员',
}

export const classStatusLabelMap: Record<number, string> = {
  1: '正常',
  0: '解散',
}

export const inviteStatusLabelMap: Record<number, string> = {
  1: '有效',
  0: '失效',
}

export const courseTypeLabelMap: Record<number, string> = {
  1: '必修',
  2: '选修',
}

export const authStatusLabelMap: Record<number, string> = {
  0: '未认证',
  1: '已认证',
  2: '实名失败',
}

export interface LoginPayload {
  studentId: string
  password: string
}

export interface AuthUser {
  id: number
  role: number
  studentId: string
  name: string
  avatar?: string
  college?: string
  major?: string
  authStatus?: number
}

export interface LoginResult {
  token: string
  user: AuthUser
}

export interface ActionResult {
  success: boolean
  message: string
}

export interface UserItem {
  id: number
  role: number
  studentId?: string
  name: string
  id_card: string
  college: string
  major: string
  classId?: number | null
  phone?: string
  email?: string
  authStatus?: number
  status: number
  createTime: string
  title?: string
  teachMajor?: string
  office?: string
}

export interface UserListParams {
  page: number
  pageSize: number
  role?: number
  keyword?: string
}

export type UserListResult = PaginatedResult<UserItem>

export interface CreateUserResult {
  id: number
  studentId: string
  name: string
  role: number
  defaultPassword: string
}

export interface UserPayload {
  name: string
  role: number
  id_card: string
  college: string
  major: string
  phone?: string
  email?: string
  classId?: number | null
  title?: string
  teachMajor?: string
  office?: string
  status?: number
  authStatus?: number
}

export interface ClassItem {
  id: number
  name: string
  major: string
  semester: string
  college: string
  teacherId?: number | null
  teacherUserId?: number | null
  teacherName?: string
  teacherPhone?: string
  teacherEmail?: string
  studentCount: number
  inviteCode?: string
  inviteStatus?: number
  inviteExpireTime?: string
  status: number
  createTime: string
  avatar?: string
}

export interface ClassListParams {
  page: number
  pageSize: number
  keyword?: string
}

export type ClassListResult = PaginatedResult<ClassItem>

export interface ResetInviteCodeResult extends ActionResult {
  inviteCode: string
}

export interface ClassPayload {
  name: string
  major: string
  semester: string
  college: string
  avatar?: string
  avatarFile?: File | null
  teacherId?: number | null
  teacherUserId?: number | null
  useLimit?: number | null
  expireTime?: string
  status?: number
}

export interface CourseItem {
  id: number
  name: string
  type: number
  credit: number
  teacherId?: number | null
  teacherUserId?: number | null
  teacherName?: string
  college: string
  maxStudent?: number
  currentCount?: number
  description?: string
  tags?: string
  timetables?: CourseTimetable[]
  createTime: string
}

export interface CourseTimetable {
  id: number
  weekStart: number
  weekEnd: number
  weekday: number
  section: string
  location: string
  semester: string
}

export interface CourseListParams {
  page: number
  pageSize: number
  type?: number
  keyword?: string
}

export type CourseListResult = PaginatedResult<CourseItem>

export interface CoursePayload {
  name: string
  type: number
  credit: number
  teacherId?: number | null
  teacherUserId?: number | null
  college: string
  maxStudent?: number | null
  description?: string
  tags?: string
}

export interface AnnouncementItem {
  id: number
  type?: string
  title: string
  content: string
  publisher: string
  viewCount?: number
  status?: number
  createTime: string
}

export interface AnnouncementListParams {
  page: number
  pageSize: number
  keyword?: string
}

export type AnnouncementListResult = PaginatedResult<AnnouncementItem>

export interface AnnouncementPayload {
  type?: string
  title: string
  content: string
  publisher: string
  status?: number
}

export interface UserStatistics {
  totalUsers: number
  studentCount: number
  teacherCount: number
  adminCount: number
  authenticatedCount: number
}

export interface ClassStatistics {
  totalClasses: number
  classStudentStats: ClassStudentStat[]
}

export interface CourseStatistics {
  totalCourses: number
  requiredCourses: number
  electiveCourses: number
  courseEnrollment: CourseEnrollmentStat[]
}

export interface ScoreStatistics {
  totalScores: number
  avgScore: number
  scoreDistribution: ScoreDistributionStat[]
}

export interface CardStatistics {
  totalCards: number
  activeCards: number
  lostCards: number
  monthlyTransactions: number
  monthlyAmount: number
}

export interface ClassStudentStat {
  id: number
  name: string
  studentCount: number
}

export interface CourseEnrollmentStat {
  id: number
  name: string
  capacity: number
  currentCount: number
  enrollmentRate: string
}

export interface ScoreDistributionStat {
  grade: string
  count: number
}

export interface ResetPasswordResult extends ActionResult {
  defaultPassword: string
}

export interface DashboardMetric {
  label: string
  value: string | number
  hint?: string
  tone?: 'blue' | 'green' | 'orange' | 'purple' | 'red'
}
