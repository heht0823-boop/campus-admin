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

export function getTimetables(params: TimetableListParams) {
  return http.get<TimetableListResult>('/api/admin/timetables/list', {
    params: compactParams(normalizeListParams(params)),
  })
}

export function createTimetable(data: TimetablePayload) {
  return http.post<TimetableItem, TimetablePayload>('/api/admin/timetables/create', data)
}

export function updateTimetable(timetableId: number, data: Partial<TimetablePayload>) {
  return http.put<TimetableItem, Partial<TimetablePayload>>(
    `/api/admin/timetables/${timetableId}`,
    data,
  )
}

export function deleteTimetable(timetableId: number) {
  return http.delete<ActionResult>(`/api/admin/timetables/${timetableId}`)
}

export function importTimetables(records: TimetablePayload[]) {
  return http.post<ActionResult, { records: TimetablePayload[] }>('/api/admin/timetables/import', {
    records,
  })
}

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

export function getClassOptions(
  params: { keyword?: string; semester?: string; teacherUserId?: number; pageSize?: number } = {},
) {
  return http.get<{ list: OptionItem[] }>('/api/admin/options/classes', {
    params: compactParams(params),
  })
}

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

export function getSemesterOptions() {
  return http.get<{ list: OptionItem[] }>('/api/admin/options/semesters')
}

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

export function getCourseSelections(params: CourseSelectionListParams) {
  return http.get<CourseSelectionListResult>('/api/admin/course-selections/list', {
    params: compactParams(normalizeListParams(params)),
  })
}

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

export function cancelCourseSelection(selectionId: number) {
  return http.delete<ActionResult>(`/api/admin/course-selections/${selectionId}`)
}

export function getExams(params: ExamListParams) {
  return http.get<ExamListResult>('/api/admin/exams/list', {
    params: compactParams(normalizeListParams(params)),
  })
}

export function createExam(data: ExamPayload) {
  return http.post<ExamItem, ExamPayload>('/api/admin/exams/create', data)
}

export function getExamDetail(examId: number) {
  return http.get<ExamItem>(`/api/admin/exams/${examId}`)
}

export function updateExam(examId: number, data: Partial<ExamPayload>) {
  return http.put<ExamItem, Partial<ExamPayload>>(`/api/admin/exams/${examId}`, data)
}

export function deleteExam(examId: number) {
  return http.delete<ActionResult>(`/api/admin/exams/${examId}`)
}

export function importExams(records: ExamPayload[]) {
  return http.post<ActionResult, { records: ExamPayload[] }>('/api/admin/exams/import', { records })
}

export function importExamStudents(examId: number, records: NonNullable<ExamPayload['records']>) {
  return http.post<ActionResult, { records: NonNullable<ExamPayload['records']> }>(
    `/api/admin/exams/${examId}/students/import`,
    { records },
  )
}

export function getScores(params: ScoreListParams) {
  return http.get<ScoreListResult>('/api/admin/scores/list', {
    params: compactParams(normalizeListParams(params)),
  })
}

export function createScore(data: ScorePayload) {
  return http.post<ScoreItem, ScorePayload>('/api/admin/scores/create', data)
}

export function updateScore(scoreId: number, data: Partial<ScorePayload>) {
  return http.put<ScoreItem, Partial<ScorePayload>>(`/api/admin/scores/${scoreId}`, data)
}

export function deleteScore(scoreId: number) {
  return http.delete<ActionResult>(`/api/admin/scores/${scoreId}`)
}

export function importScores(records: ScorePayload[]) {
  return http.post<ActionResult, { records: ScorePayload[] }>('/api/admin/scores/import', {
    records,
  })
}

export function publishScores() {
  return http.post<ActionResult>('/api/admin/scores/publish')
}

export function recalculateScores(data: { semester?: string; courseId?: number }) {
  return http.post<ActionResult, { semester?: string; courseId?: number }>(
    '/api/admin/scores/recalculate',
    data,
  )
}

export function getEvaluationTasks(params: EvaluationListParams) {
  return http.get<EvaluationTaskListResult>('/api/admin/evaluations/tasks', {
    params: compactParams(normalizeListParams(params)),
  })
}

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

export function createEvaluationTask(data: EvaluationTaskPayload) {
  return http.post<
    ActionResult & { createdCount?: number; skippedCount?: number; totalTargetCount?: number },
    EvaluationTaskPayload
  >('/api/admin/evaluations/tasks/create', data)
}

export function updateEvaluationTask(taskId: number, data: Partial<EvaluationTaskPayload>) {
  return http.put<EvaluationTaskItem, Partial<EvaluationTaskPayload>>(
    `/api/admin/evaluations/tasks/${taskId}`,
    data,
  )
}

export function updateEvaluationTaskStatus(taskId: number, status: number) {
  return http.put<ActionResult, { status: number }>(
    `/api/admin/evaluations/tasks/${taskId}/status`,
    { status },
  )
}

export function getEvaluationResults(params: EvaluationListParams) {
  return http.get<EvaluationTaskListResult>('/api/admin/evaluations/results', {
    params: compactParams(normalizeListParams(params)),
  })
}

export function getEvaluationResultSummary(
  courseId: number,
  params: { semester?: string; page?: number; pageSize?: number } = {},
) {
  return http.get<EvaluationResultSummary>(`/api/admin/evaluations/results/${courseId}`, {
    params: compactParams(normalizeListParams(params)),
  })
}

export function exportEvaluations(data: { semester?: string; courseId?: number; status?: number }) {
  return http.post<ActionResult, { semester?: string; courseId?: number; status?: number }>(
    '/api/admin/evaluations/export',
    data,
  )
}

export function getFeedbacks(params: FeedbackListParams) {
  return http.get<FeedbackListResult>('/api/admin/feedbacks/list', {
    params: compactParams(normalizeListParams(params)),
  })
}

export function assignFeedback(
  feedbackId: number,
  data: { handleDepartment?: string; handleUserId?: number },
) {
  return http.put<ActionResult, { handleDepartment?: string; handleUserId?: number }>(
    `/api/admin/feedbacks/${feedbackId}/assign`,
    data,
  )
}

export function replyFeedback(
  feedbackId: number,
  data: { handleContent: string; status?: number },
) {
  return http.put<ActionResult, { handleContent: string; status?: number }>(
    `/api/admin/feedbacks/${feedbackId}/reply`,
    data,
  )
}

export function updateFeedbackStatus(feedbackId: number, status: number) {
  return http.put<ActionResult, { status: number }>(`/api/admin/feedbacks/${feedbackId}/status`, {
    status,
  })
}

export function deleteFeedback(feedbackId: number) {
  return http.delete<ActionResult>(`/api/admin/feedbacks/${feedbackId}`)
}

export function getFeedbackStatistics() {
  return http.get<FeedbackStatistics>('/api/admin/feedbacks/statistics')
}

export function getCards(params: CardListParams) {
  return http.get<CardListResult>('/api/admin/cards/list', {
    params: compactParams(normalizeListParams(params)),
  })
}

export function createCard(data: CardPayload) {
  return http.post<CardItem, CardPayload>('/api/admin/cards/create', data)
}

export function updateCardStatus(cardId: number, status: number) {
  return http.put<ActionResult, { status: number }>(`/api/admin/cards/${cardId}/status`, { status })
}

export function getCardRecords(
  cardId: number,
  params: { page: number; pageSize: number; type?: number },
) {
  return http.get<CardRecordListResult>(`/api/admin/cards/${cardId}/records`, {
    params: compactParams(normalizeListParams(params)),
  })
}

export function adjustCard(
  cardId: number,
  data: { amount: number; type?: number; location?: string; orderNo?: string },
) {
  return http.post<
    ActionResult,
    { amount: number; type?: number; location?: string; orderNo?: string }
  >(`/api/admin/cards/${cardId}/adjust`, data)
}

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

export function getCardStatistics() {
  return http.get<CardStatistics>('/api/admin/cards/statistics')
}

export function getMessages(params: MessageListParams) {
  return http.get<MessageListResult>('/api/admin/messages/list', {
    params: compactParams(normalizeListParams(params)),
  })
}

export function createMessage(data: MessagePayload) {
  return http.post<CreateMessageResult, MessagePayload>('/api/admin/messages/create', data)
}

export function broadcastMessage(data: MessagePayload) {
  return http.post<ActionResult, MessagePayload>('/api/admin/messages/broadcast', data)
}

export function previewMessageTargets(
  data: Pick<MessagePayload, 'role' | 'classId' | 'userIds'> & { page?: number; pageSize?: number },
) {
  return http.post<
    MessagePreviewResult,
    Pick<MessagePayload, 'role' | 'classId' | 'userIds'> & { page?: number; pageSize?: number }
  >('/api/admin/messages/preview-targets', data)
}

export function deleteMessage(messageId: number) {
  return http.delete<ActionResult>(`/api/admin/messages/${messageId}`)
}

export function getMessageStatistics() {
  return http.get<Record<string, unknown>>('/api/admin/messages/statistics')
}

export function getBusinesses(params: BusinessListParams) {
  return http.get<BusinessListResult>('/api/admin/businesses/list', {
    params: compactParams(normalizeListParams(params)),
  })
}

export function updateBusinessStatus(moduleType: string, id: number, status: number) {
  return http.put<BusinessItem, { status: number }>(
    `/api/admin/businesses/${moduleType}/${id}/status`,
    { status },
  )
}

export function deleteBusiness(moduleType: string, id: number) {
  return http.delete<ActionResult>(`/api/admin/businesses/${moduleType}/${id}`)
}

export function getBusinessOrders(params: BusinessOrderListParams) {
  return http.get<BusinessOrderListResult>('/api/admin/businesses/orders', {
    params: compactParams(normalizeListParams(params)),
  })
}

export function updateBusinessOrderStatus(
  orderId: number,
  data: { status?: number; payStatus?: number },
) {
  return http.put<BusinessOrderItem, { status?: number; payStatus?: number }>(
    `/api/admin/businesses/orders/${orderId}/status`,
    data,
  )
}

export function getBusinessComments(params: BusinessCommentListParams) {
  return http.get<BusinessCommentListResult>('/api/admin/businesses/comments', {
    params: compactParams(normalizeListParams(params)),
  })
}

export function deleteBusinessComment(commentId: number) {
  return http.delete<ActionResult>(`/api/admin/businesses/comments/${commentId}`)
}
