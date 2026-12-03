import type {
  ActionResult,
  AnnouncementItem,
  AuthUser,
  BusinessCommentItem,
  BusinessItem,
  BusinessOrderItem,
  CardStatistics,
  ClassItem,
  ClassStatistics,
  CourseEnrollmentStat,
  CourseItem,
  CourseStatistics,
  CourseTimetable,
  CreateUserResult,
  CardItem,
  CardRecordItem,
  CourseSelectionItem,
  EvaluationResultSummary,
  EvaluationTargetsResult,
  EvaluationTargetItem,
  EvaluationTaskItem,
  ExamItem,
  ExamStudentItem,
  FeedbackItem,
  FeedbackStatistics,
  MessageItem,
  MessagePreviewResult,
  MessagePreviewTarget,
  OptionItem,
  ResetInviteCodeResult,
  ResetPasswordResult,
  ScoreDistributionStat,
  ScoreItem,
  ScoreStatistics,
  TimetableItem,
  UserItem,
  UserStatistics,
} from '@/types/admin'
import {
  normalizeActionMessage,
  normalizeStatus,
  pick,
  toNumber,
  toOptionalNumber,
  toOptionalString,
  toStringValue,
} from '@/utils/apiNormalize'

/**
 * 管理端领域模型归一化集合。
 *
 * 后端接口可能混用 camelCase、snake_case 或不同业务别名；页面和 store 只消费这里输出的稳定字段。
 */

/** 归一化当前登录管理员资料。 */
export function normalizeAuthUser(item: unknown): AuthUser {
  return {
    id: toNumber(pick(item, ['id', 'userId'])),
    role: toNumber(pick(item, ['role'])),
    studentId: toStringValue(pick(item, ['studentId', 'student_id', 'account'])),
    name: toStringValue(pick(item, ['name', 'realName', 'username'])),
    avatar: toOptionalString(pick(item, ['avatar', 'avatarUrl'])),
    college: toOptionalString(pick(item, ['college'])),
    major: toOptionalString(pick(item, ['major'])),
    authStatus: toOptionalNumber(pick(item, ['authStatus', 'auth_status'])),
  }
}

/** 归一化用户管理列表和详情中的用户项。 */
export function normalizeUserItem(item: unknown): UserItem {
  return {
    id: toNumber(pick(item, ['id', 'userId'])),
    role: toNumber(pick(item, ['role']), 1),
    studentId: toOptionalString(pick(item, ['studentId', 'student_id', 'workNo', 'account'])),
    name: toStringValue(pick(item, ['name', 'realName', 'username']), '未命名用户'),
    id_card: toStringValue(pick(item, ['id_card', 'idCard', 'identityCard'])),
    college: toStringValue(pick(item, ['college'])),
    major: toStringValue(pick(item, ['major'])),
    classId: toOptionalNumber(pick(item, ['classId', 'class_id'])),
    phone: toOptionalString(pick(item, ['phone', 'mobile'])),
    email: toOptionalString(pick(item, ['email'])),
    authStatus: toNumber(pick(item, ['authStatus', 'auth_status']), 0),
    status: normalizeStatus(pick(item, ['status']), 1),
    createTime: toStringValue(pick(item, ['createTime', 'create_time', 'createdAt', 'created_at'])),
    title: toOptionalString(pick(item, ['title'])),
    teachMajor: toOptionalString(pick(item, ['teachMajor', 'teach_major'])),
    office: toOptionalString(pick(item, ['office'])),
  }
}

/** 归一化创建用户接口返回的初始账号和默认密码。 */
export function normalizeCreateUserResult(item: unknown): CreateUserResult {
  return {
    id: toNumber(pick(item, ['id', 'userId'])),
    studentId: toStringValue(pick(item, ['studentId', 'student_id', 'account'])),
    name: toStringValue(pick(item, ['name', 'realName', 'username'])),
    role: toNumber(pick(item, ['role'])),
    defaultPassword: toStringValue(pick(item, ['defaultPassword', 'default_password', 'password'])),
  }
}

/** 归一化班级列表、详情和老师关联信息。 */
export function normalizeClassItem(item: unknown): ClassItem {
  return {
    id: toNumber(pick(item, ['id', 'classId'])),
    name: toStringValue(pick(item, ['name', 'className']), '未命名班级'),
    major: toStringValue(pick(item, ['major'])),
    semester: toStringValue(pick(item, ['semester', 'term'])),
    college: toStringValue(pick(item, ['college'])),
    teacherId: toOptionalNumber(pick(item, ['teacherId', 'teacher_id'])),
    teacherUserId: toOptionalNumber(pick(item, ['teacherUserId', 'teacher_user_id'])),
    teacherName: toOptionalString(pick(item, ['teacherName', 'teacher_name'])),
    teacherPhone: toOptionalString(pick(item, ['teacherPhone', 'teacher_phone'])),
    teacherEmail: toOptionalString(pick(item, ['teacherEmail', 'teacher_email'])),
    studentCount: toNumber(pick(item, ['studentCount', 'student_count', 'count'])),
    inviteCode: toOptionalString(pick(item, ['inviteCode', 'invite_code'])),
    inviteStatus: toOptionalNumber(pick(item, ['inviteStatus', 'invite_status'])),
    inviteExpireTime: toOptionalString(pick(item, ['inviteExpireTime', 'invite_expire_time'])),
    status: normalizeStatus(pick(item, ['status']), 1),
    createTime: toStringValue(pick(item, ['createTime', 'create_time', 'createdAt', 'created_at'])),
    avatar: toOptionalString(pick(item, ['avatar', 'avatarUrl'])),
  }
}

/** 归一化课程详情中的排课片段。 */
export function normalizeCourseTimetable(item: unknown): CourseTimetable {
  return {
    id: toNumber(pick(item, ['id'])),
    weekStart: toNumber(pick(item, ['weekStart', 'week_start'])),
    weekEnd: toNumber(pick(item, ['weekEnd', 'week_end'])),
    weekday: toNumber(pick(item, ['weekday', 'weekDay'])),
    section: toStringValue(pick(item, ['section'])),
    location: toStringValue(pick(item, ['location'])),
    semester: toStringValue(pick(item, ['semester', 'term'])),
  }
}

/** 归一化课程列表和详情。 */
export function normalizeCourseItem(item: unknown): CourseItem {
  const timetables = pick<unknown[]>(item, ['timetables', 'timeTables'], [])

  return {
    id: toNumber(pick(item, ['id', 'courseId'])),
    name: toStringValue(pick(item, ['name', 'courseName']), '未命名课程'),
    type: toNumber(pick(item, ['type', 'courseType']), 1),
    credit: toNumber(pick(item, ['credit'])),
    teacherId: toOptionalNumber(pick(item, ['teacherId', 'teacher_id'])),
    teacherUserId: toOptionalNumber(pick(item, ['teacherUserId', 'teacher_user_id'])),
    teacherName: toOptionalString(pick(item, ['teacherName', 'teacher_name'])),
    college: toStringValue(pick(item, ['college'])),
    maxStudent: toOptionalNumber(pick(item, ['maxStudent', 'max_student', 'capacity'])),
    currentCount: toOptionalNumber(pick(item, ['currentCount', 'current_count', 'selectedCount'])),
    description: toOptionalString(pick(item, ['description'])),
    tags: toOptionalString(pick(item, ['tags'])),
    timetables: Array.isArray(timetables) ? timetables.map(normalizeCourseTimetable) : [],
    createTime: toStringValue(pick(item, ['createTime', 'create_time', 'createdAt', 'created_at'])),
  }
}

/** 归一化教务运营中的课表记录。 */
export function normalizeTimetableItem(item: unknown): TimetableItem {
  return {
    id: toNumber(pick(item, ['id', 'timetableId'])),
    courseId: toNumber(pick(item, ['courseId', 'course_id'])),
    courseName: toStringValue(pick(item, ['courseName', 'course_name']), '未命名课程'),
    teacherId: toOptionalNumber(pick(item, ['teacherId', 'teacher_id'])),
    teacherUserId: toOptionalNumber(pick(item, ['teacherUserId', 'teacher_user_id'])),
    teacherName: toOptionalString(pick(item, ['teacherName', 'teacher_name'])),
    classId: toOptionalNumber(pick(item, ['classId', 'class_id'])),
    className: toOptionalString(pick(item, ['className', 'class_name'])),
    weekStart: toNumber(pick(item, ['weekStart', 'week_start'])),
    weekEnd: toNumber(pick(item, ['weekEnd', 'week_end'])),
    weekday: toNumber(pick(item, ['weekday', 'weekDay'])),
    section: toStringValue(pick(item, ['section'])),
    location: toOptionalString(pick(item, ['location'])),
    semester: toStringValue(pick(item, ['semester', 'term'])),
    studentCount: toOptionalNumber(pick(item, ['studentCount', 'student_count'])),
    createTime: toOptionalString(
      pick(item, ['createTime', 'create_time', 'createdAt', 'created_at']),
    ),
    updateTime: toOptionalString(
      pick(item, ['updateTime', 'update_time', 'updatedAt', 'updated_at']),
    ),
  }
}

/** 归一化选课记录。 */
export function normalizeCourseSelectionItem(item: unknown): CourseSelectionItem {
  return {
    id: toNumber(pick(item, ['id', 'selectionId'])),
    userId: toOptionalNumber(pick(item, ['userId', 'user_id'])),
    courseId: toNumber(pick(item, ['courseId', 'course_id'])),
    courseName: toOptionalString(pick(item, ['courseName', 'course_name'])),
    courseType: toOptionalNumber(pick(item, ['courseType', 'course_type'])),
    credit: toOptionalNumber(pick(item, ['credit'])),
    studentUserId: toNumber(pick(item, ['userId', 'user_id'])),
    studentName: toOptionalString(pick(item, ['studentName', 'userName', 'name'])),
    studentId: toOptionalString(
      pick(item, ['studentId', 'student_id', 'studentNo', 'student_no', 'account']),
    ),
    studentNo: toOptionalString(pick(item, ['studentNo', 'student_no', 'studentId', 'student_id'])),
    classId: toOptionalNumber(pick(item, ['classId', 'class_id'])),
    className: toOptionalString(pick(item, ['className', 'class_name'])),
    semester: toOptionalString(pick(item, ['semester', 'term'])),
    status: normalizeStatus(pick(item, ['status']), 1),
    createTime: toOptionalString(
      pick(item, ['createTime', 'create_time', 'createdAt', 'created_at']),
    ),
  }
}

/** 归一化考试学生绑定记录。 */
export function normalizeExamStudentItem(item: unknown): ExamStudentItem {
  return {
    id: toNumber(pick(item, ['id'])),
    userId: toNumber(pick(item, ['userId', 'user_id'])),
    name: toStringValue(pick(item, ['name', 'userName', 'user_name']), '未命名学生'),
    studentId: toOptionalString(pick(item, ['studentId', 'student_id'])),
    classId: toOptionalNumber(pick(item, ['classId', 'class_id'])),
    className: toOptionalString(pick(item, ['className', 'class_name'])),
    seat: toOptionalString(pick(item, ['seat'])),
    attendStatus: toOptionalNumber(pick(item, ['attendStatus', 'attend_status', 'status'])),
  }
}

/** 归一化考试安排记录及其学生明细。 */
export function normalizeExamItem(item: unknown): ExamItem {
  const students = pick<unknown[]>(item, ['students', 'records'], [])
  const classIds = pick<unknown[]>(item, ['classIds', 'class_ids'], [])
  const classNames = pick<unknown[]>(item, ['classNames', 'class_names'], [])

  return {
    id: toNumber(pick(item, ['id', 'examId'])),
    courseId: toNumber(pick(item, ['courseId', 'course_id'])),
    courseName: toStringValue(pick(item, ['courseName', 'course_name']), '未命名课程'),
    teacherId: toOptionalNumber(pick(item, ['teacherId', 'teacher_id'])),
    teacherUserId: toOptionalNumber(pick(item, ['teacherUserId', 'teacher_user_id'])),
    teacherName: toOptionalString(pick(item, ['teacherName', 'teacher_name'])),
    classIds: Array.isArray(classIds) ? classIds.map((id) => toNumber(id)).filter(Boolean) : [],
    classNames: Array.isArray(classNames)
      ? classNames.map((name) => toStringValue(name)).filter(Boolean)
      : [],
    examDate: toStringValue(pick(item, ['examDate', 'exam_date'])),
    examTime: toStringValue(pick(item, ['examTime', 'exam_time'])),
    location: toStringValue(pick(item, ['location'])),
    studentCount: toNumber(pick(item, ['studentCount', 'student_count'])),
    status: toStringValue(pick(item, ['status']), 'upcoming'),
    students: Array.isArray(students) ? students.map(normalizeExamStudentItem) : [],
    createTime: toOptionalString(
      pick(item, ['createTime', 'create_time', 'createdAt', 'created_at']),
    ),
    updateTime: toOptionalString(
      pick(item, ['updateTime', 'update_time', 'updatedAt', 'updated_at']),
    ),
  }
}

/** 归一化成绩记录，兼容总评和平时/期中/期末分数字段。 */
export function normalizeScoreItem(item: unknown): ScoreItem {
  return {
    id: toNumber(pick(item, ['id', 'scoreId'])),
    userId: toNumber(pick(item, ['userId', 'user_id'])),
    userName: toStringValue(pick(item, ['userName', 'user_name', 'name']), '未命名学生'),
    studentId: toOptionalString(pick(item, ['studentId', 'student_id'])),
    classId: toOptionalNumber(pick(item, ['classId', 'class_id'])),
    className: toOptionalString(pick(item, ['className', 'class_name'])),
    courseId: toNumber(pick(item, ['courseId', 'course_id'])),
    courseName: toStringValue(pick(item, ['courseName', 'course_name']), '未命名课程'),
    courseType: toOptionalNumber(pick(item, ['courseType', 'course_type'])),
    teacherId: toOptionalNumber(pick(item, ['teacherId', 'teacher_id'])),
    semester: toStringValue(pick(item, ['semester', 'term'])),
    score: toOptionalNumber(pick(item, ['score'])),
    gpa: toOptionalNumber(pick(item, ['gpa'])),
    credit: toOptionalNumber(pick(item, ['credit'])),
    usualScore: toOptionalNumber(pick(item, ['usualScore', 'usual_score'])),
    midScore: toOptionalNumber(pick(item, ['midScore', 'mid_score'])),
    finalScore: toOptionalNumber(pick(item, ['finalScore', 'final_score'])),
    usualWeight: toOptionalNumber(pick(item, ['usualWeight', 'usual_weight'])),
    midWeight: toOptionalNumber(pick(item, ['midWeight', 'mid_weight'])),
    finalWeight: toOptionalNumber(pick(item, ['finalWeight', 'final_weight'])),
    classRank: toOptionalNumber(pick(item, ['classRank', 'class_rank'])),
    teacherComment: toOptionalString(pick(item, ['teacherComment', 'teacher_comment'])),
    publishStatus: toNumber(pick(item, ['publishStatus', 'publish_status'])),
    publishStatusText: toStringValue(pick(item, ['publishStatusText', 'publish_status_text']), '草稿'),
    publishTime: toOptionalString(pick(item, ['publishTime', 'publish_time'])),
    createTime: toOptionalString(
      pick(item, ['createTime', 'create_time', 'createdAt', 'created_at']),
    ),
    updateTime: toOptionalString(
      pick(item, ['updateTime', 'update_time', 'updatedAt', 'updated_at']),
    ),
  }
}

/** 归一化评教任务。 */
export function normalizeEvaluationTaskItem(item: unknown): EvaluationTaskItem {
  return {
    id: toNumber(pick(item, ['id', 'taskId'])),
    userId: toOptionalNumber(pick(item, ['userId', 'user_id'])),
    userName: toOptionalString(pick(item, ['userName', 'user_name', 'name'])),
    studentId: toOptionalString(pick(item, ['studentId', 'student_id'])),
    courseId: toNumber(pick(item, ['courseId', 'course_id'])),
    courseName: toOptionalString(pick(item, ['courseName', 'course_name'])),
    teacherId: toOptionalNumber(pick(item, ['teacherId', 'teacher_id'])),
    teacherName: toOptionalString(pick(item, ['teacherName', 'teacher_name'])),
    semester: toStringValue(pick(item, ['semester', 'term'])),
    score: toOptionalNumber(pick(item, ['score'])),
    content: toOptionalString(pick(item, ['content'])),
    status: normalizeStatus(pick(item, ['status']), 0),
    createTime: toOptionalString(
      pick(item, ['createTime', 'create_time', 'createdAt', 'created_at']),
    ),
  }
}

/** 归一化评教结果汇总。 */
export function normalizeEvaluationResultSummary(item: unknown): EvaluationResultSummary {
  const distribution = pick<unknown[]>(item, ['distribution'], [])
  const list = pick<unknown[]>(item, ['list', 'records'], [])

  return {
    courseId: toNumber(pick(item, ['courseId', 'course_id'])),
    semester: toOptionalString(pick(item, ['semester', 'term'])),
    averageScore: toNumber(pick(item, ['averageScore', 'average_score'])),
    submitCount: toNumber(pick(item, ['submitCount', 'submit_count'])),
    pendingCount: toNumber(pick(item, ['pendingCount', 'pending_count'])),
    distribution: Array.isArray(distribution)
      ? distribution.map((row) => ({
          score: toNumber(pick(row, ['score'])),
          count: toNumber(pick(row, ['count'])),
        }))
      : [],
    list: Array.isArray(list)
      ? list.map((row) => ({
          id: toNumber(pick(row, ['id'])),
          userId: toNumber(pick(row, ['userId', 'user_id'])),
          userName: toStringValue(pick(row, ['userName', 'user_name', 'name'])),
          studentId: toOptionalString(pick(row, ['studentId', 'student_id'])),
          score: toNumber(pick(row, ['score'])),
          content: toOptionalString(pick(row, ['content'])),
          createTime: toOptionalString(
            pick(row, ['createTime', 'create_time', 'createdAt', 'created_at']),
          ),
        }))
      : [],
    total: toNumber(pick(item, ['total'])),
    page: toNumber(pick(item, ['page']), 1),
    pageSize: toNumber(pick(item, ['pageSize', 'page_size']), 20),
  }
}

/** 归一化可参与评教的目标项。 */
export function normalizeEvaluationTargetItem(item: unknown): EvaluationTargetItem {
  return {
    userId: toNumber(pick(item, ['userId', 'user_id'])),
    name: toStringValue(pick(item, ['name', 'userName', 'user_name']), '未命名学生'),
    studentId: toOptionalString(pick(item, ['studentId', 'student_id'])),
    classId: toOptionalNumber(pick(item, ['classId', 'class_id'])),
    className: toOptionalString(pick(item, ['className', 'class_name'])),
    hasTask: Boolean(pick(item, ['hasTask', 'has_task'], false)),
  }
}

/** 归一化评教目标集合，拆分课程、老师和班级列表。 */
export function normalizeEvaluationTargets(item: unknown): EvaluationTargetsResult {
  const rows = pick<unknown[]>(item, ['list', 'records'], [])

  return {
    courseId: toNumber(pick(item, ['courseId', 'course_id'])),
    courseName: toOptionalString(pick(item, ['courseName', 'course_name'])),
    teacherUserId: toOptionalNumber(pick(item, ['teacherUserId', 'teacher_user_id'])),
    teacherName: toOptionalString(pick(item, ['teacherName', 'teacher_name'])),
    totalTargetCount: toNumber(pick(item, ['totalTargetCount', 'total_target_count', 'total'])),
    list: Array.isArray(rows) ? rows.map(normalizeEvaluationTargetItem) : [],
    total: toNumber(pick(item, ['total'])),
    page: toNumber(pick(item, ['page']), 1),
    pageSize: toNumber(pick(item, ['pageSize', 'page_size']), 20),
  }
}

/** 归一化反馈列表和详情。 */
export function normalizeFeedbackItem(item: unknown): FeedbackItem {
  return {
    id: toNumber(pick(item, ['id', 'feedbackId'])),
    userId: toOptionalNumber(pick(item, ['userId', 'user_id'])),
    userName: toOptionalString(pick(item, ['userName', 'user_name', 'name'])),
    title: toOptionalString(pick(item, ['title'])),
    content: toStringValue(pick(item, ['content'])),
    status: normalizeStatus(pick(item, ['status']), 0),
    handleDepartment: toOptionalString(pick(item, ['handleDepartment', 'handle_department'])),
    handleUserId: toOptionalNumber(pick(item, ['handleUserId', 'handle_user_id'])),
    handleContent: toOptionalString(pick(item, ['handleContent', 'handle_content'])),
    satisfaction: toOptionalNumber(pick(item, ['satisfaction'])),
    createTime: toOptionalString(
      pick(item, ['createTime', 'create_time', 'createdAt', 'created_at']),
    ),
    updateTime: toOptionalString(
      pick(item, ['updateTime', 'update_time', 'updatedAt', 'updated_at']),
    ),
  }
}

/** 归一化反馈统计卡片数据。 */
export function normalizeFeedbackStatistics(item: unknown): FeedbackStatistics {
  return {
    total: toNumber(pick(item, ['total'])),
    pending: toNumber(pick(item, ['pending'])),
    processing: toNumber(pick(item, ['processing'])),
    resolved: toNumber(pick(item, ['resolved'])),
    closed: toNumber(pick(item, ['closed'])),
    avgSatisfaction: toNumber(pick(item, ['avgSatisfaction', 'avg_satisfaction'])),
  }
}

/** 归一化校园卡基础信息。 */
export function normalizeCardItem(item: unknown): CardItem {
  return {
    id: toNumber(pick(item, ['id', 'cardId'])),
    userId: toNumber(pick(item, ['userId', 'user_id'])),
    userName: toOptionalString(pick(item, ['userName', 'user_name', 'name'])),
    studentId: toOptionalString(pick(item, ['studentId', 'student_id'])),
    classId: toOptionalNumber(pick(item, ['classId', 'class_id'])),
    className: toOptionalString(pick(item, ['className', 'class_name'])),
    phone: toOptionalString(pick(item, ['phone', 'mobile'])),
    cardNo: toStringValue(pick(item, ['cardNo', 'card_no'])),
    balance: toNumber(pick(item, ['balance'])),
    status: toNumber(pick(item, ['status']), 1),
    createTime: toOptionalString(
      pick(item, ['createTime', 'create_time', 'createdAt', 'created_at']),
    ),
    updateTime: toOptionalString(
      pick(item, ['updateTime', 'update_time', 'updatedAt', 'updated_at']),
    ),
  }
}

/** 归一化校园卡流水记录。 */
export function normalizeCardRecordItem(item: unknown): CardRecordItem {
  return {
    id: toNumber(pick(item, ['id', 'recordId'])),
    cardId: toNumber(pick(item, ['cardId', 'card_id'])),
    amount: toNumber(pick(item, ['amount'])),
    type: toNumber(pick(item, ['type'])),
    location: toOptionalString(pick(item, ['location'])),
    orderNo: toOptionalString(pick(item, ['orderNo', 'order_no'])),
    createTime: toOptionalString(
      pick(item, ['createTime', 'create_time', 'createdAt', 'created_at']),
    ),
  }
}

/** 归一化系统消息记录。 */
export function normalizeMessageItem(item: unknown): MessageItem {
  return {
    id: toNumber(pick(item, ['id', 'messageId'])),
    userId: toOptionalNumber(pick(item, ['userId', 'user_id'])),
    userName: toOptionalString(pick(item, ['userName', 'user_name', 'name'])),
    type: toNumber(pick(item, ['type']), 1),
    title: toStringValue(pick(item, ['title']), '未命名消息'),
    content: toStringValue(pick(item, ['content'])),
    relatedId: toOptionalNumber(pick(item, ['relatedId', 'related_id'])),
    isRead: pick(item, ['isRead', 'is_read']),
    createTime: toOptionalString(
      pick(item, ['createTime', 'create_time', 'createdAt', 'created_at']),
    ),
  }
}

/** 归一化消息预览目标用户。 */
export function normalizeMessagePreviewTarget(item: unknown): MessagePreviewTarget {
  return {
    userId: toNumber(pick(item, ['userId', 'user_id'])),
    name: toStringValue(pick(item, ['name', 'userName', 'user_name']), '未命名用户'),
    studentId: toOptionalString(pick(item, ['studentId', 'student_id'])),
    role: toNumber(pick(item, ['role']), 1),
    classId: toOptionalNumber(pick(item, ['classId', 'class_id'])),
    className: toOptionalString(pick(item, ['className', 'class_name'])),
  }
}

/** 归一化消息预览结果。 */
export function normalizeMessagePreviewResult(item: unknown): MessagePreviewResult {
  const rows = pick<unknown[]>(item, ['list', 'records'], [])

  return {
    total: toNumber(pick(item, ['total', 'totalCount'], Array.isArray(rows) ? rows.length : 0)),
    list: Array.isArray(rows) ? rows.map(normalizeMessagePreviewTarget) : [],
    page: toNumber(pick(item, ['page']), 1),
    pageSize: toNumber(pick(item, ['pageSize', 'page_size']), 20),
  }
}

/** 归一化下拉选项，统一 value/label 字段。 */
export function normalizeOptionItem(item: unknown): OptionItem {
  return {
    id: toOptionalNumber(pick(item, ['id'])),
    userId: toOptionalNumber(pick(item, ['userId', 'user_id'])),
    value: pick(item, ['value']),
    label: toStringValue(pick(item, ['label', 'name', 'courseName', 'className']), '未命名选项'),
    name: toOptionalString(pick(item, ['name'])),
    role: toOptionalNumber(pick(item, ['role'])),
    studentId: toOptionalString(pick(item, ['studentId', 'student_id'])),
    classId: toOptionalNumber(pick(item, ['classId', 'class_id'])),
    className: toOptionalString(pick(item, ['className', 'class_name'])),
    courseId: toOptionalNumber(pick(item, ['courseId', 'course_id'])),
    courseName: toOptionalString(pick(item, ['courseName', 'course_name'])),
    teacherUserId: toOptionalNumber(pick(item, ['teacherUserId', 'teacher_user_id'])),
    teacherName: toOptionalString(pick(item, ['teacherName', 'teacher_name'])),
    semester: toOptionalString(pick(item, ['semester', 'term'])),
    hasScore:
      pick(item, ['hasScore', 'has_score']) === undefined
        ? undefined
        : Boolean(pick(item, ['hasScore', 'has_score'])),
  }
}

/** 归一化业务模块内容项。 */
export function normalizeBusinessItem(item: unknown): BusinessItem {
  return {
    id: toNumber(pick(item, ['id'])),
    moduleType: toStringValue(
      pick(item, ['moduleType', 'module_type', 'businessType', 'business_type']),
    ),
    hasProtectedOrder: Boolean(pick(item, ['hasProtectedOrder', 'has_protected_order'])),
    title: toOptionalString(pick(item, ['title', 'name'])),
    content: toOptionalString(pick(item, ['content', 'description'])),
    userName: toOptionalString(pick(item, ['userName', 'user_name', 'publisherName', 'name'])),
    status: toOptionalNumber(pick(item, ['status'])),
    createTime: toOptionalString(
      pick(item, ['createTime', 'create_time', 'createdAt', 'created_at']),
    ),
  }
}

/** 归一化业务订单记录。 */
export function normalizeBusinessOrderItem(item: unknown): BusinessOrderItem {
  return {
    id: toNumber(pick(item, ['id', 'orderId', 'order_id'])),
    businessType: toOptionalString(
      pick(item, ['businessType', 'business_type', 'moduleType', 'module_type']),
    ),
    title: toOptionalString(pick(item, ['title', 'name', 'orderNo', 'order_no'])),
    userName: toOptionalString(pick(item, ['userName', 'user_name', 'buyerName', 'name'])),
    status: toOptionalNumber(pick(item, ['status'])),
    payStatus: toOptionalNumber(pick(item, ['payStatus', 'pay_status'])),
    amount: toOptionalNumber(pick(item, ['amount', 'price'])),
    createTime: toOptionalString(
      pick(item, ['createTime', 'create_time', 'createdAt', 'created_at']),
    ),
  }
}

/** 归一化业务评论记录。 */
export function normalizeBusinessCommentItem(item: unknown): BusinessCommentItem {
  return {
    id: toNumber(pick(item, ['id', 'commentId', 'comment_id'])),
    targetType: toOptionalString(pick(item, ['targetType', 'target_type'])),
    content: toOptionalString(pick(item, ['content'])),
    userName: toOptionalString(pick(item, ['userName', 'user_name', 'name'])),
    status: toOptionalNumber(pick(item, ['status'])),
    createTime: toOptionalString(
      pick(item, ['createTime', 'create_time', 'createdAt', 'created_at']),
    ),
  }
}

/** 归一化公告列表和详情。 */
export function normalizeAnnouncementItem(item: unknown): AnnouncementItem {
  return {
    id: toNumber(pick(item, ['id', 'announcementId', 'noticeId'])),
    type: toOptionalString(pick(item, ['type'])),
    title: toStringValue(pick(item, ['title']), '未命名公告'),
    content: toStringValue(pick(item, ['content'])),
    publisher: toStringValue(pick(item, ['publisher', 'publisherName']), '管理员'),
    viewCount: toNumber(pick(item, ['viewCount', 'view_count', 'views'])),
    status: normalizeStatus(pick(item, ['status']), 1),
    createTime: toStringValue(pick(item, ['createTime', 'create_time', 'createdAt', 'created_at'])),
  }
}

/** 归一化通用操作结果。 */
export function normalizeActionResult(payload: unknown, fallback: string): ActionResult {
  return normalizeActionMessage(payload, fallback)
}

/** 归一化重置密码结果。 */
export function normalizeResetPasswordResult(payload: unknown): ResetPasswordResult {
  return {
    ...normalizeActionResult(payload, '重置密码成功'),
    defaultPassword: toStringValue(
      pick(payload, ['defaultPassword', 'default_password', 'password']),
    ),
  }
}

/** 归一化重置邀请码结果。 */
export function normalizeResetInviteCodeResult(payload: unknown): ResetInviteCodeResult {
  return {
    ...normalizeActionResult(payload, '重置邀请码成功'),
    inviteCode: toStringValue(pick(payload, ['inviteCode', 'invite_code'])),
  }
}

/** 归一化用户统计。 */
export function normalizeUserStatistics(item: unknown): UserStatistics {
  return {
    totalUsers: toNumber(pick(item, ['totalUsers', 'total_users'])),
    studentCount: toNumber(pick(item, ['studentCount', 'student_count'])),
    teacherCount: toNumber(pick(item, ['teacherCount', 'teacher_count'])),
    adminCount: toNumber(pick(item, ['adminCount', 'admin_count'])),
    authenticatedCount: toNumber(pick(item, ['authenticatedCount', 'authenticated_count'])),
  }
}

/** 归一化班级统计，并兼容多种分布字段名。 */
export function normalizeClassStatistics(item: unknown): ClassStatistics {
  const rows = pick<unknown[]>(item, ['classStudentStats', 'class_student_stats', 'list'], [])

  return {
    totalClasses: toNumber(pick(item, ['totalClasses', 'total_classes'])),
    total: toNumber(pick(item, ['total'])),
    page: toNumber(pick(item, ['page']), 1),
    pageSize: toNumber(pick(item, ['pageSize', 'page_size']), 20),
    classStudentStats: Array.isArray(rows)
      ? rows.map((row) => ({
          id: toNumber(pick(row, ['id', 'classId'])),
          name: toStringValue(pick(row, ['name', 'className'])),
          studentCount: toNumber(pick(row, ['studentCount', 'student_count', 'count'])),
          major: toOptionalString(pick(row, ['major'])),
          college: toOptionalString(pick(row, ['college'])),
          teacherName: toOptionalString(pick(row, ['teacherName', 'teacher_name'])),
          teacherTitle: toOptionalString(pick(row, ['teacherTitle', 'teacher_title'])),
        }))
      : [],
  }
}

/** 归一化课程选课占用率统计。 */
export function normalizeCourseEnrollment(item: unknown): CourseEnrollmentStat {
  return {
    id: toNumber(pick(item, ['id', 'courseId'])),
    name: toStringValue(pick(item, ['name', 'courseName'])),
    capacity: toNumber(pick(item, ['capacity', 'maxStudent', 'max_student'])),
    currentCount: toNumber(pick(item, ['currentCount', 'current_count'])),
    enrollmentRate: toStringValue(pick(item, ['enrollmentRate', 'enrollment_rate']), '0'),
    type: toOptionalNumber(pick(item, ['type'])),
    typeText: toOptionalString(pick(item, ['typeText', 'type_text'])),
    credit: toOptionalNumber(pick(item, ['credit'])),
    semester: toOptionalString(pick(item, ['semester', 'term'])),
    teacherName: toOptionalString(pick(item, ['teacherName', 'teacher_name'])),
  }
}

/** 归一化课程统计。 */
export function normalizeCourseStatistics(item: unknown): CourseStatistics {
  const rows = pick<unknown[]>(item, ['courseEnrollment', 'course_enrollment', 'list'], [])

  return {
    totalCourses: toNumber(pick(item, ['totalCourses', 'total_courses'])),
    requiredCourses: toNumber(pick(item, ['requiredCourses', 'required_courses'])),
    electiveCourses: toNumber(pick(item, ['electiveCourses', 'elective_courses'])),
    total: toNumber(pick(item, ['total'])),
    page: toNumber(pick(item, ['page']), 1),
    pageSize: toNumber(pick(item, ['pageSize', 'page_size']), 20),
    courseEnrollment: Array.isArray(rows) ? rows.map(normalizeCourseEnrollment) : [],
  }
}

/** 归一化成绩分布统计。 */
export function normalizeScoreStatistics(item: unknown): ScoreStatistics {
  const rows = pick<unknown[]>(item, ['scoreDistribution', 'score_distribution', 'list'], [])

  return {
    totalScores: toNumber(pick(item, ['totalScores', 'total_scores'])),
    avgScore: toNumber(pick(item, ['avgScore', 'avg_score'])),
    scoreDistribution: Array.isArray(rows)
      ? rows.map<ScoreDistributionStat>((row) => ({
          grade: toStringValue(pick(row, ['grade', 'label'])),
          count: toNumber(pick(row, ['count', 'value'])),
        }))
      : [],
  }
}

/** 归一化校园卡统计。 */
export function normalizeCardStatistics(item: unknown): CardStatistics {
  return {
    totalCards: toNumber(pick(item, ['totalCards', 'total_cards'])),
    activeCards: toNumber(pick(item, ['activeCards', 'active_cards'])),
    lostCards: toNumber(pick(item, ['lostCards', 'lost_cards'])),
    monthlyTransactions: toNumber(pick(item, ['monthlyTransactions', 'monthly_transactions'])),
    monthlyAmount: toNumber(pick(item, ['monthlyAmount', 'monthly_amount'])),
  }
}
