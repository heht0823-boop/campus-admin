import type { PaginatedResult } from './common'

/** 用户角色文案映射：1 学生、2 老师、3 管理员。 */
export const roleLabelMap: Record<number, string> = {
  1: '学生',
  2: '老师',
  3: '管理员',
}

/** 班级状态文案映射。 */
export const classStatusLabelMap: Record<number, string> = {
  1: '正常',
  0: '解散',
}

/** 邀请码状态文案映射。 */
export const inviteStatusLabelMap: Record<number, string> = {
  1: '有效',
  0: '失效',
}

/** 课程类型文案映射。 */
export const courseTypeLabelMap: Record<number, string> = {
  1: '必修',
  2: '选修',
}

/** 实名认证状态文案映射。 */
export const authStatusLabelMap: Record<number, string> = {
  0: '未认证',
  1: '已认证',
  2: '实名失败',
}

/** 选课状态文案映射。 */
export const selectionStatusLabelMap: Record<number, string> = {
  1: '已选',
  0: '已退',
}

/** 反馈处理状态文案映射。 */
export const feedbackStatusLabelMap: Record<number, string> = {
  0: '待处理',
  1: '处理中',
  2: '已解决',
  3: '关闭',
}

export const cardStatusLabelMap: Record<number, string> = {
  1: '正常',
  2: '挂失',
}

export const messageTypeLabelMap: Record<number, string> = {
  1: '系统',
  2: '订单',
  3: '互动',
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
  college?: string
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

export interface TimetableItem {
  id: number
  courseId: number
  courseName: string
  teacherId?: number | null
  teacherUserId?: number | null
  teacherName?: string
  classId?: number | null
  className?: string
  weekStart: number
  weekEnd: number
  weekday: number
  section: string
  location?: string
  semester: string
  studentCount?: number
  createTime?: string
  updateTime?: string
}

export interface TimetableListParams {
  page: number
  pageSize: number
  courseId?: number
  classId?: number
  teacherUserId?: number
  semester?: string
  weekday?: number
  keyword?: string
}

export type TimetableListResult = PaginatedResult<TimetableItem>

export interface TimetablePayload {
  courseId: number
  classId?: number
  classIds?: number[]
  weekStart: number
  weekEnd: number
  weekday: number
  section: string
  location?: string
  semester: string
}

export interface CourseSelectionItem {
  id: number
  userId?: number
  courseId: number
  courseName?: string
  courseType?: number
  credit?: number
  studentUserId: number
  studentName?: string
  studentId?: string
  studentNo?: string
  classId?: number | null
  className?: string
  semester?: string
  status: number
  createTime?: string
}

export interface CourseSelectionListParams {
  page: number
  pageSize: number
  courseId?: number
  studentId?: number
  userId?: number
  classId?: number
  semester?: string
  status?: number
  keyword?: string
}

export type CourseSelectionListResult = PaginatedResult<CourseSelectionItem>

export interface ExamStudentItem {
  id: number
  userId: number
  name: string
  studentId?: string
  classId?: number | null
  className?: string
  seat?: string
  attendStatus?: number
}

export interface ExamItem {
  id: number
  courseId: number
  courseName: string
  teacherId?: number | null
  teacherUserId?: number | null
  teacherName?: string
  classIds?: number[]
  classNames?: string[]
  examDate: string
  examTime: string
  location: string
  studentCount: number
  status: 'upcoming' | 'ended' | string
  students?: ExamStudentItem[]
  createTime?: string
  updateTime?: string
}

export interface ExamListParams {
  page: number
  pageSize: number
  courseId?: number
  classId?: number
  teacherUserId?: number
  semester?: string
  status?: string
  keyword?: string
}

export type ExamListResult = PaginatedResult<ExamItem>

export interface ExamPayload {
  courseId: number
  courseName?: string
  examDate: string
  examTime: string
  location: string
  classId?: number | null
  classIds?: number[]
  students?: Array<{ userId: number; seat?: string; status?: number }>
  records?: Array<{ userId: number; seat?: string; status?: number }>
}

export interface ScoreItem {
  id: number
  userId: number
  userName: string
  studentId?: string
  classId?: number | null
  className?: string
  courseId: number
  courseName: string
  courseType?: number
  teacherId?: number | null
  semester: string
  score?: number | null
  gpa?: number | null
  credit?: number | null
  usualScore?: number | null
  midScore?: number | null
  finalScore?: number | null
  usualWeight?: number | null
  midWeight?: number | null
  finalWeight?: number | null
  classRank?: number | null
  teacherComment?: string
  publishStatus?: number
  publishStatusText?: string
  publishTime?: string | null
  createTime?: string
  updateTime?: string
}

export interface ScoreListParams {
  page: number
  pageSize: number
  semester?: string
  courseId?: number
  classId?: number
  studentId?: number
  keyword?: string
}

export type ScoreListResult = PaginatedResult<ScoreItem>

export interface ScorePayload {
  userId: number
  courseId: number
  semester: string
  score?: number | null
  gpa?: number | null
  credit?: number | null
  usualScore?: number | null
  midScore?: number | null
  finalScore?: number | null
  usualWeight?: number | null
  midWeight?: number | null
  finalWeight?: number | null
  classRank?: number | null
  teacherComment?: string
}

export interface EvaluationTaskItem {
  id: number
  userId?: number
  userName?: string
  studentId?: string
  courseId: number
  courseName?: string
  teacherId?: number | null
  teacherName?: string
  semester: string
  score?: number | null
  content?: string
  status: number
  createTime?: string
}

export interface EvaluationListParams {
  page: number
  pageSize: number
  semester?: string
  courseId?: number
  status?: number
}

export type EvaluationTaskListResult = PaginatedResult<EvaluationTaskItem>

export interface EvaluationTaskPayload {
  userId?: number
  courseId: number
  teacherId?: number | null
  semester: string
  score?: number | null
  content?: string
  status?: number
  classIds?: number[]
  studentIds?: number[]
}

export interface EvaluationTargetItem {
  userId: number
  name: string
  studentId?: string
  classId?: number | null
  className?: string
  hasTask: boolean
}

export interface EvaluationTargetsResult {
  courseId: number
  courseName?: string
  teacherUserId?: number | null
  teacherName?: string
  totalTargetCount: number
  list: EvaluationTargetItem[]
  total: number
  page: number
  pageSize: number
}

export interface EvaluationResultSummary {
  courseId: number
  semester?: string
  averageScore: number
  submitCount: number
  pendingCount: number
  distribution: Array<{ score: number; count: number }>
  list: Array<{
    id: number
    userId: number
    userName: string
    studentId?: string
    score: number
    content?: string
    createTime?: string
  }>
  total: number
  page: number
  pageSize: number
}

export interface FeedbackItem {
  id: number
  userId?: number
  userName?: string
  title?: string
  content: string
  status: number
  handleDepartment?: string
  handleUserId?: number | null
  handleContent?: string
  satisfaction?: number | null
  createTime?: string
  updateTime?: string
}

export interface FeedbackListParams {
  page: number
  pageSize: number
  status?: number
  keyword?: string
  handleDepartment?: string
}

export type FeedbackListResult = PaginatedResult<FeedbackItem>

export interface FeedbackStatistics {
  total: number
  pending: number
  processing: number
  resolved: number
  closed: number
  avgSatisfaction: number
}

export interface CardItem {
  id: number
  userId: number
  userName?: string
  studentId?: string
  classId?: number | null
  className?: string
  phone?: string
  cardNo: string
  balance: number
  status: number
  createTime?: string
  updateTime?: string
}

export interface CardRecordItem {
  id: number
  cardId: number
  amount: number
  type: number
  location?: string
  orderNo?: string
  createTime?: string
}

export interface CardListParams {
  page: number
  pageSize: number
  status?: number
  keyword?: string
}

export type CardListResult = PaginatedResult<CardItem>
export type CardRecordListResult = PaginatedResult<CardRecordItem>

export interface CardPayload {
  userId: number
  cardNo?: string
  balance?: number | null
  status?: number
}

export interface MessageItem {
  id: number
  userId?: number
  userName?: string
  type: number
  title: string
  content: string
  relatedId?: number | null
  isRead?: number | boolean
  createTime?: string
}

export interface MessageListParams {
  page: number
  pageSize: number
  type?: number
  isRead?: number
  keyword?: string
}

export type MessageListResult = PaginatedResult<MessageItem>

export interface MessagePayload {
  userId?: number
  userIdentifier?: string
  role?: number
  classId?: number
  userIds?: number[]
  type?: number
  title: string
  content: string
  relatedId?: number | null
}

export interface CreateMessageResult extends MessageItem {
  receiverName?: string
  receiverStudentId?: string
}

export interface MessagePreviewTarget {
  userId: number
  name: string
  studentId?: string
  role: number
  classId?: number | null
  className?: string
}

export interface MessagePreviewResult {
  total: number
  list: MessagePreviewTarget[]
  page: number
  pageSize: number
}

export interface OptionItem {
  id?: number
  userId?: number
  value?: string | number
  label: string
  name?: string
  role?: number
  studentId?: string
  classId?: number | null
  className?: string
  courseId?: number
  courseName?: string
  teacherUserId?: number | null
  teacherName?: string
  semester?: string
  hasScore?: boolean
}

export interface BusinessItem {
  id: number
  moduleType: 'lost-found' | 'errand' | 'second-hand' | string
  hasProtectedOrder?: boolean
  title?: string
  content?: string
  userName?: string
  status?: number
  createTime?: string
}

export interface BusinessOrderItem {
  id: number
  businessType?: string
  title?: string
  userName?: string
  status?: number
  payStatus?: number
  amount?: number
  createTime?: string
}

export interface BusinessCommentItem {
  id: number
  targetType?: string
  content?: string
  userName?: string
  status?: number
  createTime?: string
}

export interface BusinessListParams {
  page: number
  pageSize: number
  moduleType?: string
  status?: number
}

export interface BusinessOrderListParams {
  page: number
  pageSize: number
  status?: number
  businessType?: string
}

export interface BusinessCommentListParams {
  page: number
  pageSize: number
  targetType?: string
  status?: number
}

export type BusinessListResult = PaginatedResult<BusinessItem>
export type BusinessOrderListResult = PaginatedResult<BusinessOrderItem>
export type BusinessCommentListResult = PaginatedResult<BusinessCommentItem>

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
  type?: string
  status?: number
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
  total: number
  page: number
  pageSize: number
  classStudentStats: ClassStudentStat[]
}

export interface CourseStatistics {
  totalCourses: number
  requiredCourses: number
  electiveCourses: number
  total: number
  page: number
  pageSize: number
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
  major?: string
  college?: string
  teacherName?: string
  teacherTitle?: string
}

export interface CourseEnrollmentStat {
  id: number
  name: string
  capacity: number
  currentCount: number
  enrollmentRate: string
  type?: number
  typeText?: string
  credit?: number
  semester?: string
  teacherName?: string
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
