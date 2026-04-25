import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { login } from '@/apis/auth'
import type { AuthUser, LoginPayload } from '@/types/admin'
import { clearStoredUser, clearToken, getStoredUser, getToken, setStoredUser, setToken } from '@/utils/storage'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<AuthUser | null>(getStoredUser<AuthUser>())
  const token = ref<string | null>(getToken())
  const isLoading = ref(false)
  const error = ref<unknown>(null)

  const isAuthenticated = computed(() => Boolean(token.value && user.value))
  const isAdmin = computed(() => user.value?.role === 3)

  if (token.value && user.value?.role !== 3) {
    clearToken()
    clearStoredUser()
    token.value = null
    user.value = null
  }

  async function signIn(payload: LoginPayload) {
    isLoading.value = true
    error.value = null

    try {
      const result = await login(payload)
      if (result.user.role !== 3) {
        throw new Error('当前账号不是管理员，无法进入管理端。')
      }

      token.value = result.token
      user.value = result.user
      setToken(result.token)
      setStoredUser(result.user)
      return result
    } catch (err) {
      error.value = err
      throw err
    } finally {
      isLoading.value = false
    }
  }

  function signOut() {
    token.value = null
    user.value = null
    clearToken()
    clearStoredUser()
  }

  return { user, token, isLoading, error, isAuthenticated, isAdmin, signIn, signOut }
})
