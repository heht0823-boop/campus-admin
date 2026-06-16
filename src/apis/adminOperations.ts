import http from '@/utils/request'
import type {
  ActionResult,
  BusinessCommentListParams,
  BusinessCommentListResult,
  BusinessItem,
  BusinessListParams,
  BusinessListResult,
  BusinessOrderItem,
  BusinessOrderListParams,
  BusinessOrderListResult,
  CardItem,
  CardListParams,
  CardListResult,
  CardPayload,
  CardRecordListResult,
  CardStatistics,
  CourseSelectionListParams,
  CourseSelectionListResult,
  CourseSelectionItem,
  CreateMessageResult,
  EvaluationListParams,
  EvaluationResultSummary,
  EvaluationTargetsResult,
  EvaluationTaskItem,
  EvaluationTaskListResult,
  EvaluationTaskPayload,
  ExamItem,
  ExamListParams,
  ExamListResult,
  ExamPayload,
  FeedbackListParams,
  FeedbackListResult,
  FeedbackStatistics,
  MessageListParams,
  MessageListResult,
  MessagePayload,
  MessagePreviewResult,
  OptionItem,
  ScoreItem,
  ScoreListParams,
  ScoreListResult,
  ScorePayload,
  TimetableItem,
  TimetableListParams,
  TimetableListResult,
  TimetablePayload,
} from '@/types/admin'
import { compactParams, normalizeListParams } from '@/utils/apiNormalize'

/** 获取课表列表。 */
export function getTimetables(params: TimetableListParams) {
  return http.get<TimetableListResult>('/api/admin/timetables/list', {
    params: compactParams(normalizeListParams(params)),
  })
}

/** 创建课表。 */
export function createTimetable(data: TimetablePayload) {
  return http.post<TimetableItem, TimetablePayload>('/api/admin/timetables/create', data)
}

/** 更新课表。 */
export function updateTimetable(timetableId: number, data: Partial<TimetablePayload>) {
  return http.put<TimetableItem, Partial<TimetablePayload>>(
    `/api/admin/timetables/${timetableId}`,
    data,
  )
}

/** 删除课表。 */
export function deleteTimetable(timetableId: number) {
  return http.delete<ActionResult>(`/api/admin/timetables/${timetableId}`)
}

/** 批量导入课表。 */
export function importTimetables(records: TimetablePayload[]) {
  return http.post<ActionResult, { records: TimetablePayload[] }>('/api/admin/timetables/import', {
    records,
  })
}

/** 获取课程下拉选项。 */
export function getCourseOptions(
  params: {
    keyword?: string
    type?: number
    classId?: number
    semester?: string
    pageSize?: number
  } = {},
) {
  return http.get<{ list: OptionItem[] }>('/api/admin/options/courses', {
    params: compactParams(params),
  })
}

/** 获取班级下拉选项。 */
export function getClassOptions(
  params: { keyword?: string; semester?: string; teacherUserId?: number; pageSize?: number } = {},
) {
  return http.get<{ list: OptionItem[] }>('/api/admin/options/classes', {
    params: compactParams(params),
  })
}

/** 获取用户下拉选项。 */
export function getUserOptions(
  params: {
    keyword?: string
    role?: number
    classId?: number
    courseId?: number
    pageSize?: number
  } = {},
) {
  return http.get<{ list: OptionItem[] }>('/api/admin/options/users', {
    params: compactParams(params),
  })
}

/** 获取学期下拉选项。 */
export function getSemesterOptions() {
  return http.get<{ list: OptionItem[] }>('/api/admin/options/semesters')
}

/** 获取成绩录入场景下的学生选项。 */
export function getScoreStudentOptions(
  params: {
    keyword?: string
    courseId?: number
    classId?: number
    semester?: string
    pageSize?: number
  } = {},
) {
  return http.get<{ list: OptionItem[] }>('/api/admin/options/score-students', {
    params: compactParams(params),
  })
}

/** 获取选课记录列表。 */
export function getCourseSelections(params: CourseSelectionListParams) {
  return http.get<CourseSelectionListResult>('/api/admin/course-selections/list', {
    params: compactParams(normalizeListParams(params)),
  })
}

/** 创建单条选课记录。 */
export function createCourseSelection(data: {
  courseId: number
  userId: number
  semester?: string
}) {
  return http.post<CourseSelectionItem, { courseId: number; userId: number; semester?: string }>(
    '/api/admin/course-selections/create',
    data,
  )
}

/** 按用户或班级批量创建选课记录。 */
export function batchCourseSelection(data: {
  courseId: number
  classIds?: number[]
  userIds?: number[]
  semester?: string
}) {
  return http.post<
    ActionResult,
    { courseId: number; classIds?: number[]; userIds?: number[]; semester?: string }
  >('/api/admin/course-selections/batch', data)
}

/** 取消选课记录。 */
export function cancelCourseSelection(selectionId: number) {
  return http.delete<ActionResult>(`/api/admin/course-selections/${selectionId}`)
}

/** 获取考试安排列表。 */
export function getExams(params: ExamListParams) {
  return http.get<ExamListResult>('/api/admin/exams/list', {
    params: compactParams(normalizeListParams(params)),
  })
}

/** 创建考试安排。 */
export function createExam(data: ExamPayload) {
  return http.post<ExamItem, ExamPayload>('/api/admin/exams/create', data)
}

/** 获取考试安排详情。 */
export function getExamDetail(examId: number) {
  return http.get<ExamItem>(`/api/admin/exams/${examId}`)
}

/** 更新考试安排。 */
export function updateExam(examId: number, data: Partial<ExamPayload>) {
  return http.put<ExamItem, Partial<ExamPayload>>(`/api/admin/exams/${examId}`, data)
}

/** 删除考试安排。 */
export function deleteExam(examId: number) {
  return http.delete<ActionResult>(`/api/admin/exams/${examId}`)
}

/** 批量导入考试安排。 */
export function importExams(records: ExamPayload[]) {
  return http.post<ActionResult, { records: ExamPayload[] }>('/api/admin/exams/import', { records })
}

/** 批量导入某场考试的学生名单。 */
export function importExamStudents(examId: number, records: NonNullable<ExamPayload['records']>) {
  return http.post<ActionResult, { records: NonNullable<ExamPayload['records']> }>(
    `/api/admin/exams/${examId}/students/import`,
    { records },
  )
}

/** 获取成绩列表。 */
export function getScores(params: ScoreListParams) {
  return http.get<ScoreListResult>('/api/admin/scores/list', {
    params: compactParams(normalizeListParams(params)),
  })
}

/** 创建成绩记录。 */
export function createScore(data: ScorePayload) {
  return http.post<ScoreItem, ScorePayload>('/api/admin/scores/create', data)
}

/** 更新成绩记录。 */
export function updateScore(scoreId: number, data: Partial<ScorePayload>) {
  return http.put<ScoreItem, Partial<ScorePayload>>(`/api/admin/scores/${scoreId}`, data)
}

/** 删除成绩记录。 */
export function deleteScore(scoreId: number) {
  return http.delete<ActionResult>(`/api/admin/scores/${scoreId}`)
}

/** 批量导入成绩记录。 */
export function importScores(records: ScorePayload[]) {
  return http.post<ActionResult, { records: ScorePayload[] }>('/api/admin/scores/import', {
    records,
  })
}

/** 发布成绩。 */
export function publishScores() {
  return http.post<ActionResult>('/api/admin/scores/publish')
}

/** 按学期或课程重算成绩。 */
export function recalculateScores(data: { semester?: string; courseId?: number }) {
  return http.post<ActionResult, { semester?: string; courseId?: number }>(
    '/api/admin/scores/recalculate',
    data,
  )
}

/** 获取评教任务列表。 */
export function getEvaluationTasks(params: EvaluationListParams) {
  return http.get<EvaluationTaskListResult>('/api/admin/evaluations/tasks', {
    params: compactParams(normalizeListParams(params)),
  })
}

/** 获取评教任务可选择的课程、老师和班级目标。 */
export function getEvaluationTargets(params: {
  courseId: number
  semester: string
  classId?: number
  keyword?: string
  page?: number
  pageSize?: number
}) {
  return http.get<EvaluationTargetsResult>('/api/admin/evaluations/targets', {
    params: compactParams(normalizeListParams(params)),
  })
}

/** 创建评教任务。 */
export function createEvaluationTask(data: EvaluationTaskPayload) {
  return http.post<
    ActionResult & { createdCount?: number; skippedCount?: number; totalTargetCount?: number },
    EvaluationTaskPayload
  >('/api/admin/evaluations/tasks/create', data)
}

/** 更新评教任务。 */
export function updateEvaluationTask(taskId: number, data: Partial<EvaluationTaskPayload>) {
  return http.put<EvaluationTaskItem, Partial<EvaluationTaskPayload>>(
    `/api/admin/evaluations/tasks/${taskId}`,
    data,
  )
}

/** 更新评教任务状态。 */
export function updateEvaluationTaskStatus(taskId: number, status: number) {
  return http.put<ActionResult, { status: number }>(
    `/api/admin/evaluations/tasks/${taskId}/status`,
    { status },
  )
}

/** 获取评教结果列表。 */
export function getEvaluationResults(params: EvaluationListParams) {
  return http.get<EvaluationTaskListResult>('/api/admin/evaluations/results', {
    params: compactParams(normalizeListParams(params)),
  })
}

/** 获取某课程或学期的评教结果汇总。 */
export function getEvaluationResultSummary(
  courseId: number,
  params: { semester?: string; page?: number; pageSize?: number } = {},
) {
  return http.get<EvaluationResultSummary>(`/api/admin/evaluations/results/${courseId}`, {
    params: compactParams(normalizeListParams(params)),
  })
}

/** 导出评教结果。 */
export function exportEvaluations(data: { semester?: string; courseId?: number; status?: number }) {
  return http.post<ActionResult, { semester?: string; courseId?: number; status?: number }>(
    '/api/admin/evaluations/export',
    data,
  )
}

/** 获取反馈列表。 */
export function getFeedbacks(params: FeedbackListParams) {
  return http.get<FeedbackListResult>('/api/admin/feedbacks/list', {
    params: compactParams(normalizeListParams(params)),
  })
}

/** 分派反馈处理人。 */
export function assignFeedback(
  feedbackId: number,
  data: { handleDepartment?: string; handleUserId?: number },
) {
  return http.put<ActionResult, { handleDepartment?: string; handleUserId?: number }>(
    `/api/admin/feedbacks/${feedbackId}/assign`,
    data,
  )
}

/** 回复反馈并更新处理信息。 */
export function replyFeedback(
  feedbackId: number,
  data: { handleContent: string; status?: number },
) {
  return http.put<ActionResult, { handleContent: string; status?: number }>(
    `/api/admin/feedbacks/${feedbackId}/reply`,
    data,
  )
}

/** 更新反馈状态。 */
export function updateFeedbackStatus(feedbackId: number, status: number) {
  return http.put<ActionResult, { status: number }>(`/api/admin/feedbacks/${feedbackId}/status`, {
    status,
  })
}

/** 删除反馈。 */
export function deleteFeedback(feedbackId: number) {
  return http.delete<ActionResult>(`/api/admin/feedbacks/${feedbackId}`)
}

/** 获取反馈统计。 */
export function getFeedbackStatistics() {
  return http.get<FeedbackStatistics>('/api/admin/feedbacks/statistics')
}

/** 获取校园卡列表。 */
export function getCards(params: CardListParams) {
  return http.get<CardListResult>('/api/admin/cards/list', {
    params: compactParams(normalizeListParams(params)),
  })
}

/** 创建校园卡。 */
export function createCard(data: CardPayload) {
  return http.post<CardItem, CardPayload>('/api/admin/cards/create', data)
}

/** 更新校园卡状态。 */
export function updateCardStatus(cardId: number, status: number) {
  return http.put<ActionResult, { status: number }>(`/api/admin/cards/${cardId}/status`, { status })
}

/** 获取校园卡流水记录。 */
export function getCardRecords(
  cardId: number,
  params: { page: number; pageSize: number; type?: number },
) {
  return http.get<CardRecordListResult>(`/api/admin/cards/${cardId}/records`, {
    params: compactParams(normalizeListParams(params)),
  })
}

/** 调整校园卡余额。 */
export function adjustCard(
  cardId: number,
  data: { amount: number; type?: number; location?: string; orderNo?: string },
) {
  return http.post<
    ActionResult,
    { amount: number; type?: number; location?: string; orderNo?: string }
  >(`/api/admin/cards/${cardId}/adjust`, data)
}

/** 批量导入校园卡流水。 */
export function importCardRecords(
  records: Array<{
    cardId: number
    amount: number
    type: number
    location?: string
    orderNo?: string
  }>,
) {
  return http.post<
    ActionResult,
    {
      records: Array<{
        cardId: number
        amount: number
        type: number
        location?: string
        orderNo?: string
      }>
    }
  >('/api/admin/cards/records/import', { records })
}

/** 获取校园卡统计。 */
export function getCardStatistics() {
  return http.get<CardStatistics>('/api/admin/cards/statistics')
}

/** 获取系统消息列表。 */
export function getMessages(params: MessageListParams) {
  return http.get<MessageListResult>('/api/admin/messages/list', {
    params: compactParams(normalizeListParams(params)),
  })
}

/** 创建系统消息。 */
export function createMessage(data: MessagePayload) {
  return http.post<CreateMessageResult, MessagePayload>('/api/admin/messages/create', data)
}

/** 广播系统消息。 */
export function broadcastMessage(data: MessagePayload) {
  return http.post<ActionResult, MessagePayload>('/api/admin/messages/broadcast', data)
}

/** 预览消息目标用户。 */
export function previewMessageTargets(
  data: Pick<MessagePayload, 'role' | 'classId' | 'userIds'> & { page?: number; pageSize?: number },
) {
  return http.post<
    MessagePreviewResult,
    Pick<MessagePayload, 'role' | 'classId' | 'userIds'> & { page?: number; pageSize?: number }
  >('/api/admin/messages/preview-targets', data)
}

/** 删除系统消息。 */
export function deleteMessage(messageId: number) {
  return http.delete<ActionResult>(`/api/admin/messages/${messageId}`)
}

/** 获取系统消息统计。 */
export function getMessageStatistics() {
  return http.get<Record<string, unknown>>('/api/admin/messages/statistics')
}

/** 获取业务内容列表。 */
export function getBusinesses(params: BusinessListParams) {
  return http.get<BusinessListResult>('/api/admin/businesses/list', {
    params: compactParams(normalizeListParams(params)),
  })
}

/** 更新业务内容状态。 */
export function updateBusinessStatus(moduleType: string, id: number, status: number) {
  return http.put<BusinessItem, { status: number }>(
    `/api/admin/businesses/${moduleType}/${id}/status`,
    { status },
  )
}

/** 删除业务内容。 */
export function deleteBusiness(moduleType: string, id: number) {
  return http.delete<ActionResult>(`/api/admin/businesses/${moduleType}/${id}`)
}

/** 获取业务订单列表。 */
export function getBusinessOrders(params: BusinessOrderListParams) {
  return http.get<BusinessOrderListResult>('/api/admin/businesses/orders', {
    params: compactParams(normalizeListParams(params)),
  })
}

/** 更新业务订单状态。 */
export function updateBusinessOrderStatus(
  orderId: number,
  data: { status?: number; payStatus?: number },
) {
  return http.put<BusinessOrderItem, { status?: number; payStatus?: number }>(
    `/api/admin/businesses/orders/${orderId}/status`,
    data,
  )
}

/** 获取业务评论列表。 */
export function getBusinessComments(params: BusinessCommentListParams) {
  return http.get<BusinessCommentListResult>('/api/admin/businesses/comments', {
    params: compactParams(normalizeListParams(params)),
  })
}

/** 删除业务评论。 */
export function deleteBusinessComment(commentId: number) {
  return http.delete<ActionResult>(`/api/admin/businesses/comments/${commentId}`)
}
