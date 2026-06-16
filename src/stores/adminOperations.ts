import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import * as operationsApi from '@/apis/adminOperations'
import type {
  BusinessCommentItem,
  BusinessItem,
  BusinessOrderItem,
  CardItem,
  CardPayload,
  CourseSelectionItem,
  CreateMessageResult,
  EvaluationListParams,
  EvaluationResultSummary,
  EvaluationTargetsResult,
  EvaluationTaskItem,
  EvaluationTaskPayload,
  ExamItem,
  ExamListParams,
  ExamPayload,
  FeedbackItem,
  MessageItem,
  MessagePayload,
  MessagePreviewResult,
  OptionItem,
  ScoreItem,
  ScoreListParams,
  ScorePayload,
  TimetableItem,
  TimetableListParams,
  TimetablePayload,
} from '@/types/admin'
import {
  normalizeActionResult,
  normalizeBusinessCommentItem,
  normalizeBusinessItem,
  normalizeBusinessOrderItem,
  normalizeCardItem,
  normalizeCardRecordItem,
  normalizeCardStatistics,
  normalizeCourseSelectionItem,
  normalizeEvaluationResultSummary,
  normalizeEvaluationTargets,
  normalizeEvaluationTaskItem,
  normalizeExamItem,
  normalizeFeedbackItem,
  normalizeFeedbackStatistics,
  normalizeMessageItem,
  normalizeMessagePreviewResult,
  normalizeOptionItem,
  normalizeScoreItem,
  normalizeTimetableItem,
} from '@/utils/adminMappers'
import { normalizePagination } from '@/utils/apiNormalize'

export type OperationsTab =
  | 'timetables'
  | 'selections'
  | 'exams'
  | 'scores'
  | 'evaluations'
  | 'feedbacks'
  | 'cards'
  | 'messages'
  | 'businesses'
  | 'orders'
  | 'comments'

const defaultPageSize = 20

/**
 * 教务运营 Store。
 *
 * 一个页面承载课表、选课、考试、成绩、评教、反馈、校园卡、消息和业务审核等多个子模块，
 * 因此这里按 tab 聚合列表状态、选项缓存和对应操作。
 */
export const useAdminOperationsStore = defineStore('admin-operations', () => {
  const activeTab = ref<OperationsTab>('timetables')
  const isLoading = ref(false)
  const error = ref<unknown>(null)
  const page = ref(1)
  const size = ref(defaultPageSize)
  const total = ref(0)

  const timetables = ref<TimetableItem[]>([])
  const selections = ref<CourseSelectionItem[]>([])
  const exams = ref<ExamItem[]>([])
  const examDetail = ref<ExamItem | null>(null)
  const scores = ref<ScoreItem[]>([])
  const evaluationTasks = ref<EvaluationTaskItem[]>([])
  const evaluationSummary = ref<EvaluationResultSummary | null>(null)
  const feedbacks = ref<FeedbackItem[]>([])
  const feedbackStats = ref({
    total: 0,
    pending: 0,
    processing: 0,
    resolved: 0,
    closed: 0,
    avgSatisfaction: 0,
  })
  const cards = ref<CardItem[]>([])
  const cardRecords = ref<ReturnType<typeof normalizeCardRecordItem>[]>([])
  const cardStats = ref({
    totalCards: 0,
    activeCards: 0,
    lostCards: 0,
    monthlyTransactions: 0,
    monthlyAmount: 0,
  })
  const messages = ref<MessageItem[]>([])
  const messagePreview = ref<MessagePreviewResult | null>(null)
  const businesses = ref<BusinessItem[]>([])
  const businessOrders = ref<BusinessOrderItem[]>([])
  const businessComments = ref<BusinessCommentItem[]>([])
  const options = ref({
    courses: [] as OptionItem[],
    classes: [] as OptionItem[],
    users: [] as OptionItem[],
    students: [] as OptionItem[],
    teachers: [] as OptionItem[],
    semesters: [] as OptionItem[],
    scoreStudents: [] as OptionItem[],
  })
  const evaluationTargets = ref<EvaluationTargetsResult | null>(null)

  // 当前 tab 的列表数据统一出口，页面表格不需要知道各模块的 ref 名称。
  const currentRows = computed(() => {
    const rows = {
      timetables: timetables.value,
      selections: selections.value,
      exams: exams.value,
      scores: scores.value,
      evaluations: evaluationTasks.value,
      feedbacks: feedbacks.value,
      cards: cards.value,
      messages: messages.value,
      businesses: businesses.value,
      orders: businessOrders.value,
      comments: businessComments.value,
    }

    return rows[activeTab.value]
  })

  async function runLoading<T>(runner: () => Promise<T>) {
    isLoading.value = true
    error.value = null

    try {
      return await runner()
    } catch (err) {
      error.value = err
      throw err
    } finally {
      isLoading.value = false
    }
  }

  function syncPage(result: { total: number; page: number; pageSize: number }) {
    total.value = result.total
    page.value = result.page
    size.value = result.pageSize
  }

  function requireData<T>(raw: T, label: string): NonNullable<T> {
    if (raw === null || raw === undefined) {
      throw new Error(`${label}，服务器返回空数据，请检查后端日志`)
    }
    return raw as NonNullable<T>
  }

  async function fetchTimetables(params: Partial<TimetableListParams> = {}) {
    activeTab.value = 'timetables'
    return runLoading(async () => {
      const nextPage = params.page ?? page.value
      const nextSize = params.pageSize ?? size.value
      const result = normalizePagination(
        await operationsApi.getTimetables({ page: nextPage, pageSize: nextSize, ...params }),
        normalizeTimetableItem,
        nextPage,
        nextSize,
      )
      timetables.value = result.list
      syncPage(result)
      return timetables.value
    })
  }

  async function saveTimetable(payload: TimetablePayload, id?: number) {
    const raw = id
      ? await operationsApi.updateTimetable(id, payload)
      : await operationsApi.createTimetable(payload)
    const result = normalizeTimetableItem(raw)
    if (!result.id) {
      throw new Error('课表未创建成功，请确认后端数据')
    }
    await fetchTimetables({ page: page.value, pageSize: size.value })
    return result
  }

  async function deleteTimetable(id: number) {
    const result = normalizeActionResult(await operationsApi.deleteTimetable(id), '删除课表成功')
    await fetchTimetables({ page: 1, pageSize: size.value })
    return result
  }

  async function importTimetables(records: TimetablePayload[]) {
    const result = normalizeActionResult(
      await operationsApi.importTimetables(records),
      '课表导入成功',
    )
    await fetchTimetables({ page: 1, pageSize: size.value })
    return result
  }

  async function fetchSelections(
    params: Partial<{
      page: number
      pageSize: number
      courseId?: number
      studentId?: number
      status?: number
    }> = {},
  ) {
    activeTab.value = 'selections'
    return runLoading(async () => {
      const nextPage = params.page ?? page.value
      const nextSize = params.pageSize ?? size.value
      const result = normalizePagination(
        await operationsApi.getCourseSelections({ page: nextPage, pageSize: nextSize, ...params }),
        normalizeCourseSelectionItem,
        nextPage,
        nextSize,
      )
      selections.value = result.list
      syncPage(result)
      return selections.value
    })
  }

  async function cancelSelection(id: number) {
    const result = normalizeActionResult(
      await operationsApi.cancelCourseSelection(id),
      '撤销选课成功',
    )
    await fetchSelections({ page: 1, pageSize: size.value })
    return result
  }

  async function saveSelection(payload: {
    courseId: number
    userId?: number
    userIds?: number[]
    classIds?: number[]
    semester?: string
  }) {
    const result =
      payload.userId && !payload.userIds?.length && !payload.classIds?.length
        ? normalizeCourseSelectionItem(
            await operationsApi.createCourseSelection({
              courseId: payload.courseId,
              userId: payload.userId,
              semester: payload.semester,
            }),
          )
        : normalizeActionResult(
            requireData(
              await operationsApi.batchCourseSelection({
                courseId: payload.courseId,
                userIds: payload.userIds,
                classIds: payload.classIds,
                semester: payload.semester,
              }),
              '批量选课失败',
            ),
            '批量选课成功',
          )
    await fetchSelections({ page: 1, pageSize: size.value })
    return result
  }

  async function fetchExams(params: Partial<ExamListParams> = {}) {
    activeTab.value = 'exams'
    return runLoading(async () => {
      const nextPage = params.page ?? page.value
      const nextSize = params.pageSize ?? size.value
      const result = normalizePagination(
        await operationsApi.getExams({ page: nextPage, pageSize: nextSize, ...params }),
        normalizeExamItem,
        nextPage,
        nextSize,
      )
      exams.value = result.list
      syncPage(result)
      return exams.value
    })
  }

  async function fetchExamDetail(id: number) {
    examDetail.value = normalizeExamItem(await operationsApi.getExamDetail(id))
    return examDetail.value
  }

  async function saveExam(payload: ExamPayload, id?: number) {
    const raw = id
      ? await operationsApi.updateExam(id, payload)
      : await operationsApi.createExam(payload)
    const result = normalizeExamItem(raw)
    if (!result.id) {
      throw new Error('考试未创建成功，请确认后端数据')
    }
    await fetchExams({ page: page.value, pageSize: size.value })
    return result
  }

  async function deleteExam(id: number) {
    const result = normalizeActionResult(await operationsApi.deleteExam(id), '删除考试成功')
    await fetchExams({ page: 1, pageSize: size.value })
    return result
  }

  async function fetchScores(params: Partial<ScoreListParams> = {}) {
    activeTab.value = 'scores'
    return runLoading(async () => {
      const nextPage = params.page ?? page.value
      const nextSize = params.pageSize ?? size.value
      const result = normalizePagination(
        await operationsApi.getScores({ page: nextPage, pageSize: nextSize, ...params }),
        normalizeScoreItem,
        nextPage,
        nextSize,
      )
      scores.value = result.list
      syncPage(result)
      return scores.value
    })
  }

  async function saveScore(payload: ScorePayload, id?: number) {
    const raw = id
      ? await operationsApi.updateScore(id, payload)
      : await operationsApi.createScore(payload)
    const result = normalizeScoreItem(raw)
    if (!result.id) {
      throw new Error('成绩未录入成功，请确认后端数据')
    }
    await fetchScores({ page: page.value, pageSize: size.value })
    return result
  }

  async function deleteScore(id: number) {
    const result = normalizeActionResult(await operationsApi.deleteScore(id), '删除成绩成功')
    await fetchScores({ page: 1, pageSize: size.value })
    return result
  }

  async function publishScores() {
    return normalizeActionResult(await operationsApi.publishScores(), '成绩发布成功')
  }

  async function recalculateScores(payload: { semester?: string; courseId?: number }) {
    return normalizeActionResult(await operationsApi.recalculateScores(payload), '成绩重算完成')
  }

  async function fetchEvaluations(params: Partial<EvaluationListParams> = {}) {
    activeTab.value = 'evaluations'
    return runLoading(async () => {
      const nextPage = params.page ?? page.value
      const nextSize = params.pageSize ?? size.value
      const result = normalizePagination(
        await operationsApi.getEvaluationTasks({ page: nextPage, pageSize: nextSize, ...params }),
        normalizeEvaluationTaskItem,
        nextPage,
        nextSize,
      )
      evaluationTasks.value = result.list
      syncPage(result)
      return evaluationTasks.value
    })
  }

  async function saveEvaluationTask(payload: EvaluationTaskPayload, id?: number) {
    const raw = id
      ? await operationsApi.updateEvaluationTask(id, payload)
      : requireData(await operationsApi.createEvaluationTask(payload), '评教任务生成失败')
    const result = id
      ? normalizeEvaluationTaskItem(raw)
      : normalizeActionResult(raw, '评教任务生成完成')
    await fetchEvaluations({ page: page.value, pageSize: size.value })
    return result
  }

  async function updateEvaluationStatus(id: number, status: number) {
    const raw = requireData(
      await operationsApi.updateEvaluationTaskStatus(id, status),
      '评教状态更新失败',
    )
    const result = normalizeActionResult(raw, '评教状态已更新')
    await fetchEvaluations({ page: page.value, pageSize: size.value })
    return result
  }

  async function fetchEvaluationSummary(
    courseId: number,
    params: { semester?: string; page?: number; pageSize?: number } = {},
  ) {
    const nextPage = params.page ?? 1
    const nextSize = params.pageSize ?? 20
    evaluationSummary.value = normalizeEvaluationResultSummary(
      await operationsApi.getEvaluationResultSummary(courseId, {
        semester: params.semester,
        page: nextPage,
        pageSize: nextSize,
      }),
    )
    return evaluationSummary.value
  }

  async function fetchEvaluationTargets(payload: {
    courseId: number
    semester: string
    classId?: number
    keyword?: string
    page?: number
    pageSize?: number
  }) {
    const nextPage = payload.page ?? 1
    const nextSize = payload.pageSize ?? 20
    evaluationTargets.value = normalizeEvaluationTargets(
      await operationsApi.getEvaluationTargets({ ...payload, page: nextPage, pageSize: nextSize }),
    )
    return evaluationTargets.value
  }

  async function fetchFeedbacks(
    params: Partial<{
      page: number
      pageSize: number
      status?: number
      keyword?: string
      handleDepartment?: string
    }> = {},
  ) {
    activeTab.value = 'feedbacks'
    return runLoading(async () => {
      const nextPage = params.page ?? page.value
      const nextSize = params.pageSize ?? size.value
      const result = normalizePagination(
        await operationsApi.getFeedbacks({ page: nextPage, pageSize: nextSize, ...params }),
        normalizeFeedbackItem,
        nextPage,
        nextSize,
      )
      feedbacks.value = result.list
      syncPage(result)
      feedbackStats.value = normalizeFeedbackStatistics(await operationsApi.getFeedbackStatistics())
      return feedbacks.value
    })
  }

  async function assignFeedback(
    id: number,
    payload: { handleDepartment?: string; handleUserId?: number },
  ) {
    const raw = requireData(await operationsApi.assignFeedback(id, payload), '反馈分派失败')
    const result = normalizeActionResult(raw, '反馈已分派')
    await fetchFeedbacks({ page: page.value, pageSize: size.value })
    return result
  }

  async function replyFeedback(id: number, payload: { handleContent: string; status?: number }) {
    const raw = requireData(await operationsApi.replyFeedback(id, payload), '反馈回复失败')
    const result = normalizeActionResult(raw, '反馈已回复')
    await fetchFeedbacks({ page: page.value, pageSize: size.value })
    return result
  }

  async function updateFeedbackStatus(id: number, status: number) {
    const raw = requireData(
      await operationsApi.updateFeedbackStatus(id, status),
      '反馈状态更新失败',
    )
    const result = normalizeActionResult(raw, '反馈状态已更新')
    await fetchFeedbacks({ page: page.value, pageSize: size.value })
    return result
  }

  async function deleteFeedback(id: number) {
    const result = normalizeActionResult(await operationsApi.deleteFeedback(id), '反馈已删除')
    await fetchFeedbacks({ page: 1, pageSize: size.value })
    return result
  }

  async function fetchCards(
    params: Partial<{ page: number; pageSize: number; status?: number; keyword?: string }> = {},
  ) {
    activeTab.value = 'cards'
    return runLoading(async () => {
      const nextPage = params.page ?? page.value
      const nextSize = params.pageSize ?? size.value
      const result = normalizePagination(
        await operationsApi.getCards({ page: nextPage, pageSize: nextSize, ...params }),
        normalizeCardItem,
        nextPage,
        nextSize,
      )
      cards.value = result.list
      syncPage(result)
      cardStats.value = normalizeCardStatistics(await operationsApi.getCardStatistics())
      return cards.value
    })
  }

  async function createCard(payload: CardPayload) {
    const raw = await operationsApi.createCard(payload)
    const result = normalizeCardItem(raw)
    if (!result.id) {
      throw new Error('校园卡未开通成功，请确认后端数据')
    }
    await fetchCards({ page: 1, pageSize: size.value })
    return result
  }

  async function updateCardStatus(id: number, status: number) {
    const result = normalizeActionResult(
      await operationsApi.updateCardStatus(id, status),
      '校园卡状态已更新',
    )
    await fetchCards({ page: page.value, pageSize: size.value })
    return result
  }

  async function adjustCard(
    id: number,
    payload: { amount: number; type?: number; location?: string; orderNo?: string },
  ) {
    const raw = requireData(await operationsApi.adjustCard(id, payload), '余额调整失败')
    const result = normalizeActionResult(raw, '余额调整成功')
    await fetchCards({ page: page.value, pageSize: size.value })
    return result
  }

  async function fetchCardRecords(id: number) {
    const result = normalizePagination(
      await operationsApi.getCardRecords(id, { page: 1, pageSize: 20 }),
      normalizeCardRecordItem,
      1,
      20,
    )
    cardRecords.value = result.list
    return cardRecords.value
  }

  async function fetchMessages(
    params: Partial<{
      page: number
      pageSize: number
      type?: number
      isRead?: number
      keyword?: string
    }> = {},
  ) {
    activeTab.value = 'messages'
    return runLoading(async () => {
      const nextPage = params.page ?? page.value
      const nextSize = params.pageSize ?? size.value
      const result = normalizePagination(
        await operationsApi.getMessages({ page: nextPage, pageSize: nextSize, ...params }),
        normalizeMessageItem,
        nextPage,
        nextSize,
      )
      messages.value = result.list
      syncPage(result)
      return messages.value
    })
  }

  async function sendMessage(
    payload: MessagePayload,
    broadcast = false,
  ): Promise<ReturnType<typeof normalizeActionResult> | CreateMessageResult> {
    const result = broadcast
      ? normalizeActionResult(
          requireData(await operationsApi.broadcastMessage(payload), '广播消息发送失败'),
          '广播消息已发送',
        )
      : await operationsApi.createMessage(payload)
    await fetchMessages({ page: 1, pageSize: size.value })
    return result
  }

  async function previewMessageTargets(
    payload: Pick<MessagePayload, 'role' | 'classId' | 'userIds'> & {
      page?: number
      pageSize?: number
    },
  ) {
    messagePreview.value = normalizeMessagePreviewResult(
      await operationsApi.previewMessageTargets(payload),
    )
    return messagePreview.value
  }

  async function deleteMessage(id: number) {
    const result = normalizeActionResult(await operationsApi.deleteMessage(id), '消息已删除')
    await fetchMessages({ page: 1, pageSize: size.value })
    return result
  }

  async function fetchBusinesses(
    params: Partial<{ page: number; pageSize: number; moduleType?: string; status?: number }> = {},
  ) {
    activeTab.value = 'businesses'
    return runLoading(async () => {
      const nextPage = params.page ?? page.value
      const nextSize = params.pageSize ?? size.value
      const result = normalizePagination(
        await operationsApi.getBusinesses({ page: nextPage, pageSize: nextSize, ...params }),
        normalizeBusinessItem,
        nextPage,
        nextSize,
      )
      businesses.value = result.list
      syncPage(result)
      return businesses.value
    })
  }

  async function updateBusinessStatus(moduleType: string, id: number, status: number) {
    const result = normalizeBusinessItem(
      await operationsApi.updateBusinessStatus(moduleType, id, status),
    )
    await fetchBusinesses({ page: page.value, pageSize: size.value })
    return result
  }

  async function deleteBusiness(moduleType: string, id: number) {
    const result = normalizeActionResult(
      await operationsApi.deleteBusiness(moduleType, id),
      '内容已下架',
    )
    await fetchBusinesses({ page: 1, pageSize: size.value })
    return result
  }

  async function fetchBusinessOrders(
    params: Partial<{
      page: number
      pageSize: number
      status?: number
      businessType?: string
    }> = {},
  ) {
    activeTab.value = 'orders'
    return runLoading(async () => {
      const nextPage = params.page ?? page.value
      const nextSize = params.pageSize ?? size.value
      const result = normalizePagination(
        await operationsApi.getBusinessOrders({ page: nextPage, pageSize: nextSize, ...params }),
        normalizeBusinessOrderItem,
        nextPage,
        nextSize,
      )
      businessOrders.value = result.list
      syncPage(result)
      return businessOrders.value
    })
  }

  async function updateBusinessOrderStatus(
    id: number,
    payload: { status?: number; payStatus?: number },
  ) {
    const result = normalizeBusinessOrderItem(
      await operationsApi.updateBusinessOrderStatus(id, payload),
    )
    await fetchBusinessOrders({ page: page.value, pageSize: size.value })
    return result
  }

  async function fetchBusinessComments(
    params: Partial<{ page: number; pageSize: number; targetType?: string; status?: number }> = {},
  ) {
    activeTab.value = 'comments'
    return runLoading(async () => {
      const nextPage = params.page ?? page.value
      const nextSize = params.pageSize ?? size.value
      const result = normalizePagination(
        await operationsApi.getBusinessComments({ page: nextPage, pageSize: nextSize, ...params }),
        normalizeBusinessCommentItem,
        nextPage,
        nextSize,
      )
      businessComments.value = result.list
      syncPage(result)
      return businessComments.value
    })
  }

  async function deleteBusinessComment(id: number) {
    const result = normalizeActionResult(
      await operationsApi.deleteBusinessComment(id),
      '评论已删除',
    )
    await fetchBusinessComments({ page: 1, pageSize: size.value })
    return result
  }

  async function fetchOptions() {
    const [courses, classes, users, students, teachers, semesters, scoreStudents] =
      await Promise.all([
        operationsApi.getCourseOptions({ pageSize: 50 }),
        operationsApi.getClassOptions({ pageSize: 50 }),
        operationsApi.getUserOptions({ pageSize: 50 }),
        operationsApi.getUserOptions({ role: 1, pageSize: 50 }),
        operationsApi.getUserOptions({ role: 2, pageSize: 50 }),
        operationsApi.getSemesterOptions(),
        operationsApi.getScoreStudentOptions({ pageSize: 50 }),
      ])

    options.value = {
      courses: normalizePagination(courses, normalizeOptionItem, 1, 50).list,
      classes: normalizePagination(classes, normalizeOptionItem, 1, 50).list,
      users: normalizePagination(users, normalizeOptionItem, 1, 50).list,
      students: normalizePagination(students, normalizeOptionItem, 1, 50).list,
      teachers: normalizePagination(teachers, normalizeOptionItem, 1, 50).list,
      semesters: normalizePagination(semesters, normalizeOptionItem, 1, 50).list,
      scoreStudents: normalizePagination(scoreStudents, normalizeOptionItem, 1, 50).list,
    }

    return options.value
  }

  return {
    activeTab,
    isLoading,
    error,
    page,
    size,
    total,
    currentRows,
    timetables,
    selections,
    exams,
    examDetail,
    scores,
    evaluationTasks,
    evaluationSummary,
    feedbacks,
    feedbackStats,
    cards,
    cardRecords,
    cardStats,
    messages,
    messagePreview,
    businesses,
    businessOrders,
    businessComments,
    options,
    evaluationTargets,
    fetchTimetables,
    saveTimetable,
    deleteTimetable,
    importTimetables,
    fetchSelections,
    saveSelection,
    cancelSelection,
    fetchExams,
    fetchExamDetail,
    saveExam,
    deleteExam,
    fetchScores,
    saveScore,
    deleteScore,
    publishScores,
    recalculateScores,
    fetchEvaluations,
    saveEvaluationTask,
    updateEvaluationStatus,
    fetchEvaluationSummary,
    fetchEvaluationTargets,
    fetchFeedbacks,
    assignFeedback,
    replyFeedback,
    updateFeedbackStatus,
    deleteFeedback,
    fetchCards,
    createCard,
    updateCardStatus,
    adjustCard,
    fetchCardRecords,
    fetchMessages,
    sendMessage,
    previewMessageTargets,
    deleteMessage,
    fetchBusinesses,
    updateBusinessStatus,
    deleteBusiness,
    fetchBusinessOrders,
    updateBusinessOrderStatus,
    fetchBusinessComments,
    deleteBusinessComment,
    fetchOptions,
  }
})
