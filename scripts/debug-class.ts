import axios from 'axios'
import FormData from 'form-data'

/**
 * 班级创建调试脚本。
 *
 * 用真实管理员登录后先创建老师，再用 multipart/form-data 创建班级，
 * 方便排查后端班级接口和老师关联字段。
 */
const API_BASE = process.env.API_BASE ?? 'http://localhost:3000'
const ADMIN_ACCOUNT = 'ht20260506'
const ADMIN_PASS = '135799510Ht.'

/** 执行一次完整的老师创建和班级创建调试流程。 */
async function main() {
  console.log('🔑 登录中...')
  const res = await axios.post(`${API_BASE}/api/auth/login`, {
    studentId: ADMIN_ACCOUNT,
    password: ADMIN_PASS,
  })
  const t = res.data?.data?.token ?? res.data?.token
  if (!t) throw new Error('登录失败')
  console.log('✅ 登录成功')

  const http = axios.create({
    baseURL: API_BASE,
    headers: { Authorization: `Bearer ${t}` },
  })

  // 创建一个新的老师用户，后续班级通过 teacherUserId 关联。
  console.log('📝 创建新老师用户...')
  const ts = Date.now()
  const createTeacherRes = await http.post('/api/admin/users/create', {
    name: `调试老师${ts}`,
    role: 2,
    id_card: `1101011990${String(ts).slice(-8)}`,
    college: '计算机学院',
    major: '计算机科学与技术',
    phone: '138' + String(ts).slice(-8),
    title: '讲师',
    teachMajor: '计算机科学与技术',
  })
  console.log('✅ 老师创建响应:', JSON.stringify(createTeacherRes.data, null, 2))
  const newTeacherId = createTeacherRes.data.data.id
  console.log('👨‍🏫 新老师用户ID:', newTeacherId)

  console.log('📝 准备创建班级...')
  const fd = new FormData()
  fd.append('name', '调试班级' + Date.now())
  fd.append('major', '计算机科学与技术')
  fd.append('semester', '2024-2025学年第二学期')
  fd.append('college', '计算机学院')
  fd.append('teacherUserId', String(newTeacherId))
  fd.append('useLimit', '50')
  fd.append('expireTime', new Date('2026-09-15').toISOString())

  console.log('🚀 发送班级创建请求...')
  try {
    const createRes = await http.post('/api/admin/classes/create', fd, {
      headers: fd.getHeaders(),
    })
    console.log('✅ 班级创建成功!')
    console.log('响应数据:', JSON.stringify(createRes.data, null, 2))
  } catch (error: unknown) {
    console.error('❌ 班级创建失败!')
    if (error.response) {
      console.error('错误状态码:', error.response.status)
      console.error('错误响应数据:', JSON.stringify(error.response.data, null, 2))
    } else if (error.request) {
      console.error('请求发送失败，没有收到响应:', error.message)
    } else {
      console.error('请求配置错误:', error.message)
    }
    if (error.stack) {
      console.error('堆栈:', error.stack)
    }
  }
}

main().catch(console.error)
