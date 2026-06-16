import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { login } from '@/apis/auth'
import type { AuthUser, LoginPayload } from '@/types/admin'
import {
  clearStoredUser,
  clearToken,
  getStoredUser,
  getToken,
  setStoredUser,
  setToken,
} from '@/utils/storage'
import { normalizeAuthUser } from '@/utils/adminMappers'
import { pick, toStringValue } from '@/utils/apiNormalize'

/**
 * 管理员登录态 Store。
 *
 * 负责 token、用户资料、本地缓存同步和管理员角色校验。
 */
export const useAuthStore = defineStore('auth', () => {
  const user = ref<AuthUser | null>(getStoredUser<AuthUser>())
  const token = ref<string | null>(getToken())
  const isLoading = ref(false)
  const error = ref<unknown>(null)

  const isAuthenticated = computed(() => Boolean(token.value && user.value))
  const isAdmin = computed(() => user.value?.role === 3)

  // 防止非管理员缓存误进入管理端。
  if (token.value && user.value?.role !== 3) {
    clearToken()
    clearStoredUser()
    token.value = null
    user.value = null
  }

  /** 登录并持久化管理员 token 和资料。 */
  async function signIn(payload: LoginPayload) {
    isLoading.value = true
    error.value = null

    try {
      const result = await login(payload)
      const nextUser = normalizeAuthUser(pick(result, ['user', 'admin', 'profile'], result.user))
      const nextToken = toStringValue(pick(result, ['token', 'accessToken', 'access_token']))

      if (nextUser.role !== 3) {
        throw new Error('当前账号不是管理员，无法进入管理端。')
      }

      token.value = nextToken
      user.value = nextUser
      setToken(nextToken)
      setStoredUser(nextUser)
      return { token: nextToken, user: nextUser }
    } catch (err) {
      error.value = err
      throw err
    } finally {
      isLoading.value = false
    }
  }

  /** 退出登录并清理全部本地凭据。 */
  function signOut() {
    token.value = null
    user.value = null
    clearToken()
    clearStoredUser()
  }

  return { user, token, isLoading, error, isAuthenticated, isAdmin, signIn, signOut }
})
