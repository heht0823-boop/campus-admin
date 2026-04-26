import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import * as userApi from '@/apis/adminUsers'
import type {
  CreateUserResult,
  ResetPasswordResult,
  UserItem,
  UserListParams,
  UserPayload,
} from '@/types/admin'
import { authStatusLabelMap, roleLabelMap } from '@/types/admin'

export const useAdminUsersStore = defineStore('admin-users', () => {
  const list = ref<UserItem[]>([])
  const isLoading = ref(false)
  const error = ref<unknown>(null)
  const total = ref(0)
  const page = ref(1)
  const size = ref(20)
  const lastKeyword = ref('')
  const lastRole = ref<number | undefined>(undefined)

  const teacherOptions = computed(() =>
    list.value
      .filter((item) => item.role === 2)
      .map((item) => ({
        label: `${item.name} (${item.studentId ?? '未分配工号'})`,
        value: item.id,
      })),
  )

  function normalizeItem(item: UserItem) {
    return {
      ...item,
      roleLabel: roleLabelMap[item.role] ?? '未知角色',
      authStatusLabel: authStatusLabelMap[item.authStatus ?? 0] ?? '未认证',
      statusLabel: item.status === 1 ? '激活' : '停用',
    }
  }

  async function fetchList(
    params: Partial<UserListParams> = {},
    options: { force?: boolean } = {},
  ) {
    const nextPage = params.page ?? page.value
    const nextPageSize = params.pageSize ?? size.value
    const nextKeyword = params.keyword ?? lastKeyword.value
    const nextRole = params.role ?? lastRole.value

    if (
      !options.force &&
      list.value.length > 0 &&
      nextPage === page.value &&
      nextPageSize === size.value &&
      nextKeyword === lastKeyword.value &&
      nextRole === lastRole.value
    ) {
      return list.value
    }

    isLoading.value = true
    error.value = null

    try {
      const result = await userApi.getList({
        page: nextPage,
        pageSize: nextPageSize,
        keyword: nextKeyword,
        role: nextRole,
      })

      list.value = result.list.map(normalizeItem)
      total.value = result.total
      page.value = result.page
      size.value = result.pageSize
      lastKeyword.value = nextKeyword ?? ''
      lastRole.value = nextRole
      return list.value
    } catch (err) {
      error.value = err
      throw err
    } finally {
      isLoading.value = false
    }
  }

  async function fetchTeachers(keyword = '') {
    try {
      const result = await userApi.getList({ page: 1, pageSize: 200, keyword, role: 2 })
      return result.list.map(normalizeItem)
    } catch (err) {
      error.value = err
      throw err
    }
  }

  async function saveItem(payload: UserPayload) {
    try {
      const result = await userApi.save(payload)
      await fetchList(
        { page: 1, pageSize: size.value, keyword: lastKeyword.value, role: lastRole.value },
        { force: true },
      )
      return result as CreateUserResult
    } catch (err) {
      error.value = err
      throw err
    }
  }

  async function updateItem(userId: number, payload: Partial<UserPayload>) {
    try {
      const result = await userApi.update(userId, payload)
      await fetchList(
        {
          page: page.value,
          pageSize: size.value,
          keyword: lastKeyword.value,
          role: lastRole.value,
        },
        { force: true },
      )
      return normalizeItem(result)
    } catch (err) {
      error.value = err
      throw err
    }
  }

  async function deleteItem(userId: number) {
    try {
      const result = await userApi.deleteItem(userId)
      await fetchList(
        { page: 1, pageSize: size.value, keyword: lastKeyword.value, role: lastRole.value },
        { force: true },
      )
      return result
    } catch (err) {
      error.value = err
      throw err
    }
  }

  async function resetPassword(userId: number) {
    try {
      return (await userApi.resetPassword(userId)) as ResetPasswordResult
    } catch (err) {
      error.value = err
      throw err
    }
  }

  return {
    list,
    isLoading,
    error,
    total,
    page,
    size,
    teacherOptions,
    fetchList,
    fetchTeachers,
    saveItem,
    updateItem,
    deleteItem,
    resetPassword,
  }
})
