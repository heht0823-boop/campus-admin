export const AUTH_TOKEN_KEY = 'campus-admin-token'
export const AUTH_USER_KEY = 'campus-admin-user'

/** 读取本地 token；没有登录态时返回 null。 */
export function getToken() {
  return localStorage.getItem(AUTH_TOKEN_KEY)
}

/** 持久化登录 token，供刷新页面后恢复会话。 */
export function setToken(token: string) {
  localStorage.setItem(AUTH_TOKEN_KEY, token)
}

/** 清除 token，常用于退出登录或鉴权失败。 */
export function clearToken() {
  localStorage.removeItem(AUTH_TOKEN_KEY)
}

/** 读取本地用户资料。 */
export function getStoredUser<T>() {
  const raw = localStorage.getItem(AUTH_USER_KEY)
  return raw ? (JSON.parse(raw) as T) : null
}

/** 将当前管理员资料写入本地缓存。 */
export function setStoredUser(value: unknown) {
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(value))
}

/** 清除本地用户资料。 */
export function clearStoredUser() {
  localStorage.removeItem(AUTH_USER_KEY)
}
