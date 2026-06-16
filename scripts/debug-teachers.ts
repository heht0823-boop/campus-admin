import axios from 'axios'

/**
 * 老师数据调试脚本。
 *
 * 登录管理员账号后拉取用户列表，用于确认后端返回的老师角色、删除状态和账号状态。
 */
const API_BASE = process.env.API_BASE ?? 'http://localhost:3000'
const ADMIN_ACCOUNT = 'ht20260506'
const ADMIN_PASS = '135799510Ht.'

/** 执行一次登录和用户列表打印流程。 */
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

  console.log('📋 获取用户列表...')
  const listRes = await http.get('/api/admin/users/list', { params: { page: 1, pageSize: 100 } })
  console.log('响应:', listRes.data)

  const users = listRes.data?.data?.list ?? []
  console.log(`\n找到 ${users.length} 个用户:`)
  for (const u of users) {
    console.log(`  - id: ${u.id}, name: ${u.name}, role: ${u.role}, isDeleted: ${u.isDeleted}, status: ${u.status}`)
  }
}

main().catch(console.error)
