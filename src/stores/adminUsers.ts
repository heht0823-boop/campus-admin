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
import {
  normalizeCreateUserResult,
  normalizeActionResult,
  normalizeResetPasswordResult,
  normalizeUserItem,
} from '@/utils/adminMappers'
import { normalizePagination } from '@/utils/apiNormalize'

/**
 * 用户管理 Store。
 *
 * 缓存分页查询结果，并封装用户创建、更新、删除和密码重置等后端操作。
 */
export const useAdminUsersStore = defineStore('admin-users', () => {
  const list = ref<UserItem[]>([])
  const isLoading = ref(false)
  const error = ref<unknown>(null)
  const total = ref(0)
  const page = ref(1)
  const size = ref(20)
  const lastKeyword = ref('')
  const lastRole = ref<number | undefined>(undefined)

  // 班级和课程表单会复用老师选项，因此由用户列表统一派生。
  const teacherOptions = computed(() =>
    list.value
      .filter((item) => item.role === 2)
      .map((item) => ({
        label: `${item.name} (${item.studentId ?? '未分配工号'})`,
        value: item.id,
      })),
  )

  /** 为页面补充角色、认证和状态展示文案。 */
  function normalizeItem(item: unknown) {
    const normalizedItem = normalizeUserItem(item)

    return {
      ...normalizedItem,
      roleLabel: roleLabelMap[normalizedItem.role] ?? '未知角色',
      authStatusLabel: authStatusLabelMap[normalizedItem.authStatus ?? 0] ?? '未认证',
      statusLabel: normalizedItem.status === 1 ? '激活' : '停用',
    }
  }

  /** 带简单参数缓存的分页查询，避免重复请求同一页数据。 */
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
      const result = normalizePagination(
        await userApi.getList({
          page: nextPage,
          pageSize: nextPageSize,
          keyword: nextKeyword,
          role: nextRole,
        }),
        normalizeItem,
        nextPage,
        nextPageSize,
      )

      list.value = result.list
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
      const result = normalizePagination(
        await userApi.getList({ page: 1, pageSize: 200, keyword, role: 2 }),
        normalizeItem,
        1,
        200,
      )
      return result.list
    } catch (err) {
      error.value = err
      throw err
    }
  }

  async function saveItem(payload: UserPayload) {
    try {
      const result = await userApi.save(payload)
      const item = normalizeCreateUserResult(result) as CreateUserResult
      if (!item.id) {
        throw new Error('用户未创建成功，请确认后端数据')
      }
      await fetchList(
        { page: 1, pageSize: size.value, keyword: lastKeyword.value, role: lastRole.value },
        { force: true },
      )
      return item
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
      return normalizeActionResult(result, '删除用户成功')
    } catch (err) {
      error.value = err
      throw err
    }
  }

  async function resetPassword(userId: number) {
    try {
      return normalizeResetPasswordResult(
        await userApi.resetPassword(userId),
      ) as ResetPasswordResult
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
