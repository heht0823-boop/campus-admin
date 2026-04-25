export const AUTH_TOKEN_KEY = 'campus-admin-token'
export const AUTH_USER_KEY = 'campus-admin-user'

export function getToken() {
  return localStorage.getItem(AUTH_TOKEN_KEY)
}

export function setToken(token: string) {
  localStorage.setItem(AUTH_TOKEN_KEY, token)
}

export function clearToken() {
  localStorage.removeItem(AUTH_TOKEN_KEY)
}

export function getStoredUser<T>() {
  const raw = localStorage.getItem(AUTH_USER_KEY)
  return raw ? (JSON.parse(raw) as T) : null
}

export function setStoredUser(value: unknown) {
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(value))
}

export function clearStoredUser() {
  localStorage.removeItem(AUTH_USER_KEY)
}
