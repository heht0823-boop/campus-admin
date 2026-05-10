/**
 * 校园管理系统 Seed 脚本
 * 模拟管理员从登录开始，通过后端真实接口批量创建数据。
 * 遵循后端自动生成逻辑：学号/工号、密码、邀请码、校园卡均由后端自动生成，
 * 脚本只提交必要字段，不伪造自动生成项。
 *
 * 用法:
 *   npm install -D @faker-js/faker tsx
 *   npx tsx scripts/seed.ts
 *
 * 环境变量（可选）:
 *   API_BASE=http://localhost:3000
 */

import axios, { type AxiosInstance } from 'axios'
import { faker } from '@faker-js/faker'
import FormData from 'form-data'
import https from 'node:https'

const API_BASE = process.env.API_BASE ?? 'https://localhost:3000'
const ADMIN_ACCOUNT = 'ht20260506'
const ADMIN_PASS = '135799510Ht.'

const httpsAgent = new https.Agent({ rejectUnauthorized: false })

let http: AxiosInstance

/* ==================== 工具函数 ==================== */

function log(emoji: string, msg: string) {
  console.log(`  ${emoji} ${msg}`)
}

function progress(current: number, total: number, label: string) {
  const pct = Math.round((current / total) * 100)
  const bar = '█'.repeat(Math.ceil(pct / 5))
  const gap = '░'.repeat(20 - bar.length)
  process.stdout.write(`\r  ⏳ ${label} [${bar}${gap}] ${current}/${total}`)
  if (current === total) console.log()
}

async function api<T>(
  method: 'post' | 'get' | 'put',
  url: string,
  data?: unknown,
  params?: Record<string, unknown>,
): Promise<T> {
  try {
    const res = await http.request<{ code: number; data: T; msg?: string }>({
      method,
      url,
      data,
      params,
    })
    if (res.data.code !== 0 && res.data.code !== 200) {
      throw new Error(res.data.msg ?? '接口返回异常状态')
    }
    return res.data.data
  } catch (err: unknown) {
    if (axios.isAxiosError(err) && err.response?.data) {
      const backend = err.response.data as { msg?: string; message?: string }
      const detail = backend.msg ?? backend.message ?? err.message
      throw new Error(detail)
    }
    const msg = err instanceof Error ? err.message : String(err)
    throw new Error(msg)
  }
}

function safeRandom<T>(arr: T[], maxCount: number): T[] {
  if (arr.length === 0) return []
  const n = Math.max(1, Math.min(maxCount, arr.length))
  return faker.helpers.arrayElements(arr, n)
}

function safeInt(min: number, max: number): number {
  if (min >= max) return min
  return faker.number.int({ min, max })
}

async function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms))
}

function enrichContentWithImages(content: string): string {
  const imgCount = faker.number.int({ min: 1, max: 2 })
  let html = content
  for (let i = 0; i < imgCount; i++) {
    const imgSeed = faker.string.alphanumeric(6)
    const width = faker.number.int({ min: 700, max: 900 })
    const height = faker.number.int({ min: 350, max: 500 })
    const imgUrl = `https://picsum.photos/seed/${imgSeed}/${width}/${height}`
    const caption = faker.helpers.arrayElement(['▲ 配图', '▲ 示意图', '▲ 相关图片'])
    html += `\n<p style="text-align:center"><img src="${imgUrl}" alt="${caption}" style="max-width:100%;border-radius:8px;margin:16px 0" /><br/><em style="color:#999">${caption}</em></p>`
  }
  return html
}

/* ==================== 中文数据生成 ==================== */

const SURNAMES = [
  '张',
  '李',
  '王',
  '刘',
  '陈',
  '杨',
  '黄',
  '赵',
  '周',
  '吴',
  '徐',
  '孙',
  '马',
  '朱',
  '胡',
  '郭',
  '何',
  '林',
  '罗',
  '高',
  '梁',
  '郑',
  '谢',
  '宋',
  '唐',
  '韩',
  '冯',
  '于',
  '董',
  '萧',
  '程',
  '曹',
  '袁',
  '邓',
  '许',
  '傅',
  '沈',
  '曾',
  '彭',
  '吕',
]

const GIVEN_NAMES_MALE = [
  '伟',
  '强',
  '磊',
  '军',
  '勇',
  '杰',
  '涛',
  '明',
  '超',
  '浩',
  '鹏',
  '飞',
  '刚',
  '平',
  '辉',
  '宇',
  '文',
  '志',
  '建国',
  '建华',
  '国栋',
  '志强',
  '文博',
  '天宇',
  '浩然',
  '子轩',
  '宇轩',
  '一鸣',
  '思远',
  '俊杰',
]

const GIVEN_NAMES_FEMALE = [
  '芳',
  '敏',
  '静',
  '丽',
  '婷',
  '雪',
  '玲',
  '萍',
  '红',
  '霞',
  '秀英',
  '桂英',
  '美玲',
  '秀兰',
  '海燕',
  '玉兰',
  '秀珍',
  '凤英',
  '晓红',
  '丽华',
  '诗涵',
  '欣怡',
  '梓涵',
  '雨萱',
  '可馨',
  '月婵',
  '思雨',
  '语嫣',
  '若曦',
  '紫萱',
]

function randomChineseName(): { name: string; gender: 'male' | 'female' } {
  const gender = faker.helpers.arrayElement(['male', 'female'] as const)
  const surname = faker.helpers.arrayElement(SURNAMES)
  const pool = gender === 'male' ? GIVEN_NAMES_MALE : GIVEN_NAMES_FEMALE
  const given = faker.helpers.arrayElement(pool)
  return { name: `${surname}${given}`, gender }
}

function randomIdCard(): string {
  const area = faker.helpers.arrayElement([
    '320102',
    '330106',
    '440103',
    '510104',
    '110105',
    '310106',
    '500107',
    '420103',
    '610104',
    '370102',
  ])
  const birth = faker.date.between({ from: '1990-01-01', to: '2005-12-31' })
  const y = birth.getFullYear().toString()
  const m = String(birth.getMonth() + 1).padStart(2, '0')
  const d = String(birth.getDate()).padStart(2, '0')
  const seq = String(faker.number.int({ min: 1, max: 999 })).padStart(3, '0')
  const pre17 = `${area}${y}${m}${d}${seq}`
  const weights = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2]
  const checkCodes = ['1', '0', 'X', '9', '8', '7', '6', '5', '4', '3', '2']
  let sum = 0
  for (let i = 0; i < 17; i++) sum += Number(pre17[i]) * weights[i]
  return pre17 + checkCodes[sum % 11]
}

function randomPhone(): string {
  const prefix = faker.helpers.arrayElement([
    '130',
    '131',
    '132',
    '133',
    '134',
    '135',
    '136',
    '137',
    '138',
    '139',
    '150',
    '151',
    '152',
    '153',
    '155',
    '156',
    '157',
    '158',
    '159',
    '176',
    '177',
    '178',
    '180',
    '181',
    '182',
    '183',
    '184',
    '185',
    '186',
    '187',
    '188',
    '189',
  ])
  return prefix + String(Math.floor(Math.random() * 100000000)).padStart(8, '0')
}

const TEACHER_TITLES = ['教授', '副教授', '讲师', '助教', '高级工程师']

/* ==================== 基础数据 ==================== */

const COLLEGES = [
  '计算机科学与工程学院',
  '电子信息与自动化学院',
  '经济管理学院',
  '外国语学院',
  '数学与统计学院',
]

const MAJORS: Record<string, string[]> = {
  计算机科学与工程学院: ['计算机科学与技术', '软件工程', '数据科学与大数据技术', '人工智能'],
  电子信息与自动化学院: ['电子信息工程', '自动化', '通信工程', '微电子科学与工程'],
  经济管理学院: ['工商管理', '会计学', '国际经济与贸易', '电子商务'],
  外国语学院: ['英语', '日语', '法语', '翻译'],
  数学与统计学院: ['数学与应用数学', '信息与计算科学', '统计学', '应用统计学'],
}

const OFFICES: Record<string, string[]> = {
  计算机科学与工程学院: ['计算机系办公室', '软件工程系办公室', '数据科学系办公室'],
  电子信息与自动化学院: ['电子工程系办公室', '自动化系办公室', '通信工程系办公室'],
  经济管理学院: ['工商管理系办公室', '会计系办公室', '国际经济系办公室'],
  外国语学院: ['英语系办公室', '日语系办公室'],
  数学与统计学院: ['数学系办公室', '统计系办公室'],
}

const COURSE_CATALOG = [
  { name: '高等数学A', type: 1, credit: 5 },
  { name: '线性代数', type: 1, credit: 3 },
  { name: '概率论与数理统计', type: 1, credit: 3 },
  { name: '数据结构与算法', type: 1, credit: 4 },
  { name: '操作系统原理', type: 1, credit: 4 },
  { name: '计算机网络', type: 1, credit: 3 },
  { name: '数据库系统概论', type: 1, credit: 3 },
  { name: '编译原理', type: 1, credit: 3 },
  { name: 'Python数据分析与可视化', type: 2, credit: 2 },
  { name: 'Web前端开发实战', type: 2, credit: 2 },
  { name: 'Java企业级开发', type: 2, credit: 3 },
  { name: '人工智能导论', type: 2, credit: 2 },
  { name: '大学英语综合', type: 1, credit: 4 },
  { name: '日语入门', type: 2, credit: 2 },
  { name: '统计学原理', type: 1, credit: 3 },
  { name: '嵌入式系统设计', type: 1, credit: 3 },
  { name: '数字信号处理', type: 1, credit: 3 },
  { name: '市场营销学', type: 1, credit: 2 },
]

const COURSE_DESCRIPTIONS: Record<string, string> = {
  高等数学A:
    '本课程系统讲授函数、极限、微积分、级数等高等数学核心内容，为理工科学生奠定坚实的数学基础。',
  线性代数:
    '讲授矩阵理论、向量空间、线性变换等基本概念与计算方法，是计算机科学与工程领域的重要数学工具。',
  概率论与数理统计:
    '介绍随机事件与概率、随机变量分布、参数估计、假设检验等内容，培养学生数据分析能力。',
  数据结构与算法:
    '系统学习线性表、树、图等基本数据结构及其操作算法，训练学生的程序设计思维与算法分析能力。',
  操作系统原理: '深入讲解进程管理、内存管理、文件系统、设备管理等操作系统核心机制与实现原理。',
  计算机网络:
    '介绍网络体系结构、TCP/IP协议栈、路由算法、网络安全等核心内容，为后续网络相关课程奠定基础。',
  数据库系统概论:
    '覆盖关系数据库理论、SQL语言、数据库设计范式、事务管理等，培养学生数据库系统设计与应用能力。',
  编译原理:
    '讲授词法分析、语法分析、语义分析、中间代码生成等编译器核心技术，加深对程序语言的理解。',
  Python数据分析与可视化:
    '学习Pandas、NumPy、Matplotlib等工具，掌握数据清洗、分析与可视化实战技能。',
  Web前端开发实战:
    '系统学习HTML5、CSS3、JavaScript与Vue/React框架，通过项目实战掌握前端开发全流程。',
  Java企业级开发: '涵盖Spring Boot、MyBatis等技术栈，通过企业级项目学习后端开发架构与微服务设计。',
  人工智能导论:
    '介绍机器学习、深度学习、自然语言处理等AI核心技术，培养人工智能思维与基础实践能力。',
  大学英语综合: '综合训练听、说、读、写、译五项技能，提升学生英语综合应用能力与跨文化交际意识。',
  日语入门: '从五十音图开始，系统学习基础语法与会话，培养学生日语初步交流能力。',
  统计学原理: '讲授描述统计、推断统计、相关与回归分析等方法，培养统计思维与数据解读能力。',
  嵌入式系统设计:
    '学习ARM体系结构、嵌入式操作系统、驱动开发等内容，通过实践掌握嵌入式系统开发技能。',
  数字信号处理:
    '介绍离散时间信号与系统的分析方法，涵盖FFT、数字滤波器等技术，是通信与电子核心课程。',
  市场营销学: '系统学习市场分析、营销战略、消费者行为、品牌管理等，培养现代营销思维与策划能力。',
}

const LOCATIONS = [
  '博学楼A101',
  '博学楼A102',
  '博学楼A201',
  '博学楼A202',
  '博学楼B101',
  '博学楼B102',
  '博学楼B201',
  '博学楼B202',
  '笃行楼C301',
  '笃行楼C302',
  '笃行楼C401',
  '笃行楼C402',
  '致远楼D101',
  '致远楼D102',
  '致远楼D201',
  '厚德楼E201',
  '厚德楼E202',
  '明德楼F301',
  '明德楼F302',
  '知行楼G101',
  '知行楼G102',
]

const SEMESTER = '2025-2026-2'
const SEED_TS = Date.now().toString(36).slice(-4).toUpperCase()

/* ==================== 全局状态 ==================== */

interface Teacher {
  id: number
  name: string
  college: string
  title: string
  studentId: string
  defaultPassword: string
}

interface Student {
  id: number
  name: string
  college: string
  major: string
  studentId: string
  defaultPassword: string
}

const teachers: Teacher[] = []
const students: Student[] = []
const classIds: number[] = []
const courseIds: number[] = []
const courseIdMap: Record<string, number> = {}

/* ==================== 登录 ==================== */

async function login() {
  log('🔑', '管理员登录中...')
  const res = await axios.post(
    `${API_BASE}/api/auth/login`,
    {
      studentId: ADMIN_ACCOUNT,
      password: ADMIN_PASS,
    },
    {
      httpsAgent,
    },
  )
  const t = res.data?.data?.token ?? res.data?.token
  if (!t) throw new Error('登录失败，请确认后端服务已启动')
  http = axios.create({
    baseURL: API_BASE,
    timeout: 30000,
    httpsAgent,
    headers: { Authorization: `Bearer ${t}` },
  })
  log('✅', `登录成功 (${ADMIN_ACCOUNT})`)
}

/* ==================== 1. 创建老师 ==================== */

async function createTeachers() {
  log('📝', '创建老师用户...')
  const count = 15

  for (let i = 0; i < count; i++) {
    const { name } = randomChineseName()
    const college = faker.helpers.arrayElement(COLLEGES)
    const major = faker.helpers.arrayElement(MAJORS[college])
    const title = faker.helpers.arrayElement(TEACHER_TITLES)
    const teachMajor = faker.helpers.arrayElement(['计算机', '电子', '管理', '外语', '数学'])
    const office = faker.helpers.arrayElement(OFFICES[college] ?? ['院系办公室'])

    try {
      const result = await api<{ id: number; studentId: string; defaultPassword: string }>(
        'post',
        '/api/admin/users/create',
        {
          name,
          role: 2,
          id_card: randomIdCard(),
          college,
          major,
          phone: randomPhone(),
          email: `t${i + 1}_${name}@${SEED_TS}.campus.edu.cn`,
          title,
          teachMajor,
          office,
        },
      )
      teachers.push({
        id: result.id,
        name,
        college,
        title,
        studentId: result.studentId,
        defaultPassword: result.defaultPassword,
      })
      progress(i + 1, count, '创建老师')
    } catch (err) {
      log('❌', `老师 "${name}" 创建失败: ${err instanceof Error ? err.message : err}`)
    }
    await delay(30)
  }
  log('✅', `老师创建完成: ${teachers.length} 位`)
}

/* ==================== 2. 创建学生 ==================== */

async function createStudents() {
  log('📝', '创建学生用户...')
  const count = 60

  for (let i = 0; i < count; i++) {
    const { name } = randomChineseName()
    const college = faker.helpers.arrayElement(COLLEGES)
    const major = faker.helpers.arrayElement(MAJORS[college])

    try {
      const result = await api<{ id: number; studentId: string; defaultPassword: string }>(
        'post',
        '/api/admin/users/create',
        {
          name,
          role: 1,
          id_card: randomIdCard(),
          college,
          major,
          phone: randomPhone(),
          email: `s${i + 1}_${name}@${SEED_TS}.stu.campus.edu.cn`,
        },
      )
      students.push({
        id: result.id,
        name,
        college,
        major,
        studentId: result.studentId,
        defaultPassword: result.defaultPassword,
      })
      progress(i + 1, count, '创建学生')
    } catch (err) {
      log('❌', `学生 "${name}" 创建失败: ${err instanceof Error ? err.message : err}`)
    }
    await delay(20)
  }
  log('✅', `学生创建完成: ${students.length} 人`)
}

/* ==================== 3. 创建班级 ==================== */

async function createClasses() {
  log('📝', '创建班级...')
  const count = 20
  const prefixes = ['卓越', '创新', '精英', '先锋', '启航', '弘毅', '思源', '致远', '知行', '博雅']

  for (let i = 0; i < count; i++) {
    const college = faker.helpers.arrayElement(COLLEGES)
    const major = faker.helpers.arrayElement(MAJORS[college])
    const teacher = i < teachers.length ? teachers[i] : faker.helpers.arrayElement(teachers)
    const prefix = faker.helpers.arrayElement(prefixes)
    const num = (i % 5) + 1

    try {
      const className = `${college.slice(0, 4)}${prefix}${num}班${SEED_TS}`
      const fd = new FormData()
      fd.append('name', className)
      fd.append('major', major)
      fd.append('semester', SEMESTER)
      fd.append('college', college)
      fd.append('teacherUserId', String(teacher.id))
      fd.append('useLimit', String(safeInt(35, 55)))
      fd.append('expireTime', new Date('2026-09-15').toISOString())

      fd.append('avatar', faker.image.urlPicsumPhotos({ width: 200, height: 200 }))

      const res = await http.post('/api/admin/classes/create', fd, {
        headers: fd.getHeaders(),
      })
      const body = res.data as {
        code: number
        data: { id: number; inviteCode?: string }
        msg?: string
      }
      if (body.code !== 0 && body.code !== 200) {
        throw new Error(body.msg ?? '创建班级失败')
      }
      classIds.push(body.data.id)
      progress(i + 1, count, '创建班级')
    } catch (err) {
      let msg = err instanceof Error ? err.message : String(err)
      if (axios.isAxiosError(err) && err.response) {
        const respData = err.response.data
        msg = `status=${err.response.status}, data=${JSON.stringify(respData)}`
      }
      log('❌', `班级 ${i + 1} 创建失败: ${msg}`)
    }
    await delay(30)
  }
  log('✅', `班级创建完成: ${classIds.length} 个`)
}

/* ==================== 3.5 分配学生到班级 ==================== */

async function assignStudentsToClasses() {
  log('📝', '分配学生到班级...')
  if (students.length === 0 || classIds.length === 0) {
    log('⚠️', '学生或班级为空，跳过')
    return
  }

  let ok = 0
  for (let i = 0; i < students.length; i++) {
    const classId = classIds[i % classIds.length]
    try {
      await api('put', `/api/admin/users/${students[i].id}`, { classId })
      ok++
    } catch (err) {
      log(
        '⚠️',
        `学生 "${students[i].name}" 分配班级失败: ${err instanceof Error ? err.message : err}`,
      )
    }
    progress(i + 1, students.length, '分配班级')
    await delay(15)
  }
  log('✅', `班级分配完成: ${ok}/${students.length}`)
}

/* ==================== 4. 创建课程 ==================== */

async function createCourses() {
  log('📝', '创建课程...')
  const total = COURSE_CATALOG.length
  let done = 0

  for (const course of COURSE_CATALOG) {
    const college = faker.helpers.arrayElement(COLLEGES)
    const teacher = teachers[done % teachers.length]
    const description = COURSE_DESCRIPTIONS[course.name] ?? faker.lorem.sentence()

    try {
      const result = await api<{ id: number }>('post', '/api/admin/courses/create', {
        name: `${course.name}${SEED_TS}`,
        type: course.type,
        credit: course.credit,
        teacherUserId: teacher.id,
        college,
        maxStudent: safeInt(40, 100),
        description,
        tags: faker.helpers.arrayElement(['核心', '热门', '推荐', '新开', '经典', '精品']),
      })
      courseIds.push(result.id)
      courseIdMap[course.name] = result.id
    } catch (err) {
      log('❌', `课程 "${course.name}" 创建失败: ${err instanceof Error ? err.message : err}`)
    }
    done++
    progress(done, total, '创建课程')
    await delay(30)
  }
  log('✅', `课程创建完成: ${courseIds.length} 门`)
}

/* ==================== 5. 创建课表 ==================== */

async function createTimetables() {
  log('📝', '创建课表...')
  if (classIds.length === 0 || courseIds.length === 0) {
    log('⚠️', '班级或课程为空，跳过')
    return
  }

  const weekdays = [1, 2, 3, 4, 5]
  const sections = ['1-2', '3-4', '5-6', '7-8']
  const weekRanges: Array<[number, number]> = [
    [1, 16],
    [1, 8],
    [9, 16],
    [1, 12],
    [5, 16],
  ]

  const rows: Array<{ courseId: number; classId: number }> = []
  for (const courseId of courseIds) {
    const assigned = safeRandom(classIds, safeInt(1, 4))
    for (const classId of assigned) rows.push({ courseId, classId })
  }

  if (rows.length === 0) {
    log('⚠️', '无课表条目')
    return
  }

  let ok = 0
  let done = 0
  for (const row of rows) {
    try {
      const [ws, we] = faker.helpers.arrayElement(weekRanges)
      await api('post', '/api/admin/timetables/create', {
        courseId: row.courseId,
        classId: row.classId,
        weekStart: ws,
        weekEnd: we,
        weekday: faker.helpers.arrayElement(weekdays),
        section: faker.helpers.arrayElement(sections),
        location: faker.helpers.arrayElement(LOCATIONS),
        semester: SEMESTER,
      })
      ok++
    } catch (err) {
      log(
        '⚠️',
        `课表(c${row.courseId}/b${row.classId}): ${err instanceof Error ? err.message : err}`,
      )
    }
    done++
    progress(done, rows.length, '创建课表')
    await delay(15)
  }
  log('✅', `课表完成: ${ok}/${rows.length}`)
}

/* ==================== 6. 创建考试安排 ==================== */

async function createExams() {
  log('📝', '创建考试安排...')
  if (classIds.length === 0 || courseIds.length === 0) {
    log('⚠️', '班级或课程为空，跳过')
    return
  }

  const examCourses = safeRandom(courseIds, Math.min(8, courseIds.length))
  const times = ['08:30-10:30', '10:50-12:50', '14:00-16:00', '16:20-18:20']
  const dates = [
    '2026-06-15',
    '2026-06-16',
    '2026-06-17',
    '2026-06-22',
    '2026-06-23',
    '2026-06-24',
    '2026-06-29',
    '2026-06-30',
    '2026-07-01',
    '2026-07-06',
    '2026-07-07',
    '2026-07-08',
  ]

  const rows: Array<{ courseId: number; classId: number; date: string; time: string }> = []
  for (const courseId of examCourses) {
    const examClasses = safeRandom(classIds, safeInt(1, 3))
    const date = faker.helpers.arrayElement(dates)
    const time = faker.helpers.arrayElement(times)
    for (const classId of examClasses) rows.push({ courseId, classId, date, time })
  }

  if (rows.length === 0) {
    log('⚠️', '无考试条目')
    return
  }

  let ok = 0
  let done = 0
  for (const row of rows) {
    try {
      await api('post', '/api/admin/exams/create', {
        courseId: row.courseId,
        examDate: row.date,
        examTime: row.time,
        location: faker.helpers.arrayElement(LOCATIONS),
        classId: row.classId,
      })
      ok++
    } catch (err) {
      log(
        '⚠️',
        `考试(c${row.courseId}/b${row.classId}): ${err instanceof Error ? err.message : err}`,
      )
    }
    done++
    progress(done, rows.length, '创建考试')
    await delay(15)
  }
  log('✅', `考试完成: ${ok}/${rows.length}`)
}

/* ==================== 7. 创建选课记录 ==================== */

async function createSelections() {
  log('📝', '创建选课记录...')
  if (courseIds.length === 0 || students.length === 0) {
    log('⚠️', '课程或学生为空，跳过')
    return
  }

  let ok = 0
  let done = 0
  for (const student of students) {
    const selected = safeRandom(courseIds, safeInt(4, Math.min(8, courseIds.length)))
    for (const courseId of selected) {
      try {
        await api('post', '/api/admin/course-selections/create', {
          courseId,
          userId: student.id,
          semester: SEMESTER,
        })
        ok++
      } catch {
        // 可能已选，正常跳过
      }
    }
    done++
    progress(done, students.length, '创建选课')
    await delay(10)
  }
  log('✅', `选课完成: ${ok} 条`)
}

/* ==================== 8. 录入成绩 ==================== */

async function createScores() {
  log('📝', '录入成绩...')
  if (courseIds.length === 0 || students.length === 0) {
    log('⚠️', '课程或学生为空，跳过')
    return
  }

  let ok = 0
  let done = 0
  const comments = [
    '继续努力',
    '表现优秀',
    '有较大进步空间',
    '非常出色',
    '按时完成作业',
    '课堂参与积极',
    '希望再接再厉',
    '注意基础知识巩固',
  ]

  for (const student of students) {
    const selected = safeRandom(courseIds, safeInt(3, Math.min(6, courseIds.length)))
    for (const courseId of selected) {
      try {
        const s = faker.number.float({ min: 45, max: 98, fractionDigits: 1 })
        const usual = faker.number.float({ min: 50, max: 98, fractionDigits: 1 })
        const final = faker.number.float({ min: 40, max: 98, fractionDigits: 1 })
        const mid = faker.number.float({ min: 40, max: 98, fractionDigits: 1 })
        let gpa = 0
        if (s >= 90) gpa = 4.0
        else if (s >= 85) gpa = 3.7
        else if (s >= 80) gpa = 3.3
        else if (s >= 75) gpa = 3.0
        else if (s >= 70) gpa = 2.7
        else if (s >= 65) gpa = 2.3
        else if (s >= 60) gpa = 2.0

        await api('post', '/api/admin/scores/create', {
          userId: student.id,
          courseId,
          semester: SEMESTER,
          score: s,
          gpa,
          credit: faker.helpers.arrayElement([2, 3, 4, 5]),
          usualScore: usual,
          midScore: mid,
          finalScore: final,
          usualWeight: 0.3,
          midWeight: 0.2,
          finalWeight: 0.5,
          teacherComment: faker.helpers.arrayElement(comments),
        })
        ok++
      } catch {
        // 可能已存在
      }
    }
    done++
    progress(done, students.length, '录入成绩')
    await delay(10)
  }
  log('✅', `成绩完成: ${ok} 条`)
}

/* ==================== 9. 生成评教任务 ==================== */

async function createEvaluations() {
  log('📝', '生成评教任务...')
  if (courseIds.length === 0 || classIds.length === 0) {
    log('⚠️', '课程或班级为空，跳过')
    return
  }

  const evalCourses = safeRandom(courseIds, Math.min(12, courseIds.length))
  let done = 0

  for (const courseId of evalCourses) {
    const evalClasses = safeRandom(classIds, safeInt(1, 3))
    try {
      await api('post', '/api/admin/evaluations/tasks/create', {
        courseId,
        semester: SEMESTER,
        classIds: evalClasses,
      })
    } catch (err) {
      log('⚠️', `评教(c${courseId}): ${err instanceof Error ? err.message : err}`)
    }
    done++
    progress(done, evalCourses.length, '生成评教任务')
    await delay(20)
  }
  log('✅', '评教任务生成完成')
}

/* ==================== 10. 发送系统消息 ==================== */

async function createMessages() {
  log('📝', '发送系统消息...')
  if (students.length === 0) {
    log('⚠️', '学生为空，跳过')
    return
  }

  const msgs = [
    {
      title: '关于2025-2026学年第二学期期末考试安排的通知',
      content:
        '各班级：本学期期末考试将于2026年6月15日至7月10日进行，请各位同学认真复习备考，具体考试安排请登录教务系统查询。考试期间请携带学生证和身份证入场。',
    },
    {
      title: '校园网络核心设备升级公告',
      content:
        '为提升校园网络质量，信息化中心将于本周末（周六凌晨0:00-6:00）进行核心网络设备升级维护，届时校园网将暂时中断，请各位同学提前做好安排。',
    },
    {
      title: '图书馆2026年暑期开放时间调整通知',
      content:
        '根据学校暑期工作安排，图书馆自7月12日起执行暑期开放时间：周一至周五8:00-17:00，周六周日闭馆。考研自习室正常开放。请各位读者合理安排借阅时间。',
    },
    {
      title: '第18届校园运动会报名通知',
      content:
        '学校定于2026年5月28日-29日举行第18届校园运动会，现面向全体在校生进行项目报名。比赛项目包括田径、球类、趣味运动等，有意参加的同学请于5月20日前到各学院学生会处报名。',
    },
    {
      title: '2025-2026学年奖学金评选工作启动',
      content:
        '本学年奖学金评选工作已正式启动，评选范围覆盖学业优秀奖学金、科技创新奖学金、社会工作奖学金等多个类别。请符合条件的同学于6月10日前提交申请材料。',
    },
    {
      title: '关于开展校园安全隐患排查的通知',
      content:
        '根据上级部门要求，学校将于近期开展校园安全隐患大排查工作，重点排查宿舍用电安全、实验室安全管理等内容。请各班级、各宿舍认真开展自查自纠。',
    },
    {
      title: '关于暑期社会实践活动的通知',
      content:
        '为深入学习贯彻党的二十大精神，学校组织开展2026年暑期社会实践活动，鼓励同学们结合专业特色开展社会调研、科技支农、教育帮扶等实践活动。报名截止日期：6月25日。',
    },
    {
      title: '校园一卡通系统升级维护通知',
      content:
        '校园一卡通系统将于6月8日晚22:00-24:00进行系统升级，期间部分功能可能短暂不可用，升级完成后系统功能将更加稳定，感谢大家的理解。',
    },
    {
      title: '关于举办"互联网+"大学生创新创业大赛校内选拔赛的通知',
      content:
        '第九届中国"互联网+"大学生创新创业大赛校内选拔赛现已启动，大赛面向全校学生，参赛项目类型涵盖科技创新、文化创意、社会服务等多个领域。报名截止：6月30日。',
    },
    {
      title: '毕业生离校手续办理须知',
      content:
        '2026届毕业生请于6月20日前办理离校手续，包括归还图书、结算费用、退宿等。请各位毕业生提前登录离校系统查看办理进度，按规定时间有序办理。',
    },
  ]

  let done = 0
  for (const msg of msgs) {
    try {
      const recipients = safeRandom(
        students.map((s) => s.id),
        safeInt(8, 30),
      )
      await api('post', '/api/admin/messages/broadcast', {
        userIds: recipients,
        type: 1,
        title: msg.title,
        content: msg.content,
      })
    } catch (err) {
      log('⚠️', `消息发送失败: ${err instanceof Error ? err.message : err}`)
    }
    done++
    progress(done, msgs.length, '发送消息')
    await delay(30)
  }
  log('✅', '系统消息发送完成')
}

/* ==================== 11. 发布成绩 ==================== */

async function publishScores() {
  log('📝', '发布成绩...')
  try {
    await api('post', '/api/admin/scores/publish')
    log('✅', '成绩发布完成')
  } catch (err) {
    log('⚠️', `成绩发布失败: ${err instanceof Error ? err.message : err}`)
  }
}

/* ==================== 12. 创建公告 ==================== */

async function createAnnouncements() {
  log('📝', '创建公告...')

  const announcements = [
    {
      type: 'notice',
      title: '2025-2026学年第二学期期末考试安排通知',
      content:
        '根据学校教学工作安排，2025-2026学年第二学期期末考试将于2026年6月15日至7月10日进行。请各学院做好考试组织工作，各位同学认真复习备考。考试安排已在教务系统中发布，请登录查看个人考试时间及考场信息。严格遵守考试纪律，诚信应考。',
      publisher: '教务处',
    },
    {
      type: 'news',
      title: '我校在2026年全国大学生计算机设计大赛中荣获佳绩',
      content:
        '近日，2026年（第19届）全国大学生计算机设计大赛总决赛圆满落幕。我校代表队凭借出色的创新能力和扎实的专业功底，斩获国家级一等奖2项、二等奖5项、三等奖8项，获奖总数创历史新高。特此向获奖同学及指导教师表示热烈祝贺！',
      publisher: '教务处',
    },
    {
      type: 'policy',
      title: '关于修订《校园管理实施办法》的通知',
      content:
        '为进一步规范校园管理秩序，优化育人环境，经校长办公会议研究决定，对《校园管理实施办法》进行修订。修订内容主要涉及宿舍管理、校园交通、公共设施使用等方面。新办法自2026年9月1日起施行，原办法同时废止。请各部门、各学院组织师生学习。',
      publisher: '学生工作处',
    },
    {
      type: 'notice',
      title: '2026年秋季学期选课通知',
      content:
        '2026年秋季学期选课工作即将开始，选课系统将于2026年7月5日上午10:00开放。请各位同学提前了解专业培养方案和课程信息，合理规划学习计划。选课分为三轮：第一轮为专业必修课选课（7月5日-7日），第二轮为公共选修课选课（7月8日-10日），第三轮为补退选（7月11日-13日）。',
      publisher: '教务处',
    },
    {
      type: 'news',
      title: '关于校园招聘会的通知',
      content:
        '为促进2026届毕业生高质量就业，学校定于2026年5月20日在体育馆举办春季校园招聘会。本次招聘会邀请到华为、腾讯、阿里巴巴、百度等知名企业及多家优质用人单位参会，提供岗位3000余个。请2026届毕业生携带简历积极参加，也欢迎其他年级同学前往观摩学习。',
      publisher: '就业指导中心',
    },
    {
      type: 'policy',
      title: '关于进一步加强学术道德建设的意见',
      content:
        '为维护学术尊严，规范学术行为，营造风清气正的学术环境，现就进一步加强学术道德建设提出以下意见：一、完善学术规范教育体系；二、建立健全学术诚信档案；三、严格落实学术不端行为查处机制。望全体师生自觉遵守学术规范，坚守学术诚信底线。',
      publisher: '科研处',
    },
    {
      type: 'notice',
      title: '2026年暑期学生宿舍维修通知',
      content:
        '学校计划于2026年7月15日至8月25日对学生宿舍进行集中维修，维修范围包括墙面翻新、水电设施检修、门窗维修等。请住宿学生在离校前将个人物品妥善整理存放，贵重物品请随身携带。具体维修楼栋安排请关注各宿舍楼公告栏通知。',
      publisher: '后勤管理处',
    },
    {
      type: 'news',
      title: '关于表彰2025-2026学年优秀教师的决定',
      content:
        '根据《教师教学工作考核与评优办法》，经各学院推荐、教务处审核、校长办公会议审定，决定授予张建国等15位教师"教学名师"称号，授予李明等32位教师"优秀教师"称号。希望受表彰的教师珍惜荣誉、再接再厉，全校教师以先进为榜样，不断提高教学质量。',
      publisher: '教务处',
    },
    {
      type: 'notice',
      title: '2026年大学生创新创业训练计划项目申报通知',
      content:
        '2026年大学生创新创业训练计划项目申报工作现已启动。项目分为创新训练项目、创业训练项目和创业实践项目三类。申报对象为全日制在校本科生，鼓励跨学科、跨专业组队申报。请有意申报的同学于6月15日前通过大学生创新创业管理系统提交申报材料。',
      publisher: '创新创业学院',
    },
    {
      type: 'policy',
      title: '关于2026年助学金评定工作的通知',
      content:
        '根据国家和学校关于学生资助工作的相关文件精神，现开展2026年助学金评定工作。评定对象为家庭经济困难的全日制在校本科生，评定等次分为一等、二等、三等。请符合条件的同学于6月10日前通过学生资助管理系统提交申请，各学院于6月20日前完成初审并报送学工处。',
      publisher: '学生工作处',
    },
  ]

  let done = 0
  for (const ann of announcements) {
    try {
      await api('post', '/api/admin/announcements/create', {
        type: ann.type,
        title: ann.title,
        content: enrichContentWithImages(ann.content),
        publisher: ann.publisher,
      })
    } catch (err) {
      log(
        '⚠️',
        `公告 "${ann.title.slice(0, 20)}..." 创建失败: ${err instanceof Error ? err.message : err}`,
      )
    }
    done++
    progress(done, announcements.length, '创建公告')
    await delay(30)
  }
  log('✅', '公告创建完成')
}

/* ==================== 报告 ==================== */

function report() {
  console.log('\n' + '═'.repeat(70))
  console.log('  📊  数据填充完成统计')
  console.log('═'.repeat(70))
  console.log(`  👩‍🏫  老师: ${teachers.length} 人`)
  console.log(`  🧑‍🎓  学生: ${students.length} 人`)
  console.log(`  🏫  班级: ${classIds.length} 个`)
  console.log(`  📚  课程: ${courseIds.length} 门`)
  console.log(`  📢  公告: 10 条`)
  console.log('═'.repeat(70))
  console.log('  ℹ️  学号/工号、密码、邀请码、校园卡均由后端自动生成')
  console.log('  ℹ️  校园卡在创建用户时已自动开通，无需手动创建')
  console.log('═'.repeat(70))

  console.log('\n' + '═'.repeat(70))
  console.log('  🔑  管理员账号')
  console.log('═'.repeat(70))
  console.log(`  账号: ${ADMIN_ACCOUNT}`)
  console.log(`  密码: ${ADMIN_PASS}`)

  console.log('\n' + '═'.repeat(70))
  console.log('  👩‍🏫  老师账号 (角色: 2)')
  console.log('═'.repeat(70))
  console.log('  序号  姓名         工号             密码           学院')
  console.log('  ' + '─'.repeat(62))
  for (let i = 0; i < teachers.length; i++) {
    const t = teachers[i]
    const namePad =
      t.name.length === 2 ? t.name + '　　' : t.name.length === 3 ? t.name + '　' : t.name
    console.log(
      `  ${String(i + 1).padStart(2)}    ${namePad}  ${t.studentId}    ${t.defaultPassword}    ${t.college.slice(0, 12)}`,
    )
  }

  console.log('\n' + '═'.repeat(70))
  console.log('  🧑‍🎓  学生账号 (角色: 1)')
  console.log('═'.repeat(70))
  console.log('  序号  姓名         学号             密码           班级ID')
  console.log('  ' + '─'.repeat(62))
  for (let i = 0; i < students.length; i++) {
    const s = students[i]
    const namePad =
      s.name.length === 2 ? s.name + '　　' : s.name.length === 3 ? s.name + '　' : s.name
    const cid = classIds[i % classIds.length] ?? 'N/A'
    console.log(
      `  ${String(i + 1).padStart(2)}    ${namePad}  ${s.studentId}    ${s.defaultPassword}    ${cid}`,
    )
  }

  console.log('\n' + '═'.repeat(70))
  console.log(
    '  总计: 管理员 1 + 老师 ' +
      teachers.length +
      ' + 学生 ' +
      students.length +
      ' = ' +
      (1 + teachers.length + students.length) +
      ' 个账号',
  )
  console.log('═'.repeat(70))
  console.log()
}

/* ==================== 主流程 ==================== */

async function main() {
  console.log('\n🚀 校园管理系统 - Seed 数据填充脚本\n')
  console.log(`  API: ${API_BASE}`)
  console.log(`  管理员: ${ADMIN_ACCOUNT}\n`)

  await login()

  await createTeachers()
  await createStudents()
  await createClasses()
  await assignStudentsToClasses()
  await createCourses()
  await createTimetables()
  await createExams()
  await createSelections()
  await createScores()
  await publishScores()
  await createEvaluations()
  await createMessages()
  await createAnnouncements()

  report()
}

main().catch((err) => {
  console.error(`\n❌ Seed 失败: ${err instanceof Error ? err.message : err}`)
  process.exit(1)
})
