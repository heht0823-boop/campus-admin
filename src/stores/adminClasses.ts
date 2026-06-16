import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import * as classApi from '@/apis/adminClasses'
import type { ClassItem, ClassListParams, ClassPayload } from '@/types/admin'
import { classStatusLabelMap, inviteStatusLabelMap } from '@/types/admin'
import {
  normalizeActionResult,
  normalizeClassItem,
  normalizeResetInviteCodeResult,
} from '@/utils/adminMappers'
import { normalizePagination } from '@/utils/apiNormalize'

/**
 * 班级管理 Store。
 *
 * 负责班级分页、详情、创建更新、邀请码重置和逻辑解散。
 */
export const useAdminClassesStore = defineStore('admin-classes', () => {
  const list = ref<ClassItem[]>([])
  const detail = ref<ClassItem | null>(null)
  const isLoading = ref(false)
  const error = ref<unknown>(null)
  const total = ref(0)
  const page = ref(1)
  const size = ref(20)
  const lastKeyword = ref('')
  const lastCollege = ref('')

  // 从当前列表派生学院筛选项，避免维护额外静态字典。
  const colleges = computed(() => [
    ...new Set(list.value.map((item) => item.college).filter(Boolean)),
  ])

  /** 为班级记录补齐状态和邀请码状态展示文案。 */
  function normalizeItem(item: unknown) {
    const normalizedItem = normalizeClassItem(item)

    return {
      ...normalizedItem,
      statusLabel: classStatusLabelMap[normalizedItem.status] ?? '未知',
      inviteStatusLabel: inviteStatusLabelMap[normalizedItem.inviteStatus ?? 0] ?? '未生成',
    }
  }

  /** 拉取班级列表，并复用上一次查询参数做缓存命中判断。 */
  async function fetchList(
    params: Partial<ClassListParams> = {},
    options: { force?: boolean } = {},
  ) {
    const nextPage = params.page ?? page.value
    const nextPageSize = params.pageSize ?? size.value
    const nextKeyword = params.keyword ?? lastKeyword.value
    const nextCollege = params.college !== undefined ? params.college : lastCollege.value

    if (
      !options.force &&
      list.value.length > 0 &&
      nextPage === page.value &&
      nextPageSize === size.value &&
      nextKeyword === lastKeyword.value &&
      nextCollege === lastCollege.value
    ) {
      return list.value
    }

    isLoading.value = true
    error.value = null

    try {
      const result = normalizePagination(
        await classApi.getList({
          page: nextPage,
          pageSize: nextPageSize,
          keyword: nextKeyword,
          college: nextCollege || undefined,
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
      lastCollege.value = nextCollege ?? ''
      return list.value
    } catch (err) {
      error.value = err
      throw err
    } finally {
      isLoading.value = false
    }
  }

  async function fetchDetail(classId: number, options: { force?: boolean } = {}) {
    if (!options.force && detail.value?.id === classId) {
      return detail.value
    }

    isLoading.value = true
    error.value = null

    try {
      const result = await classApi.getDetail(classId)
      detail.value = normalizeItem(result)
      return detail.value
    } catch (err) {
      error.value = err
      throw err
    } finally {
      isLoading.value = false
    }
  }

  async function saveItem(payload: ClassPayload) {
    try {
      const result = await classApi.save(payload)
      const item = normalizeItem(result)
      if (!item.id) {
        throw new Error('服务器返回异常，班级可能未创建成功，请检查后端日志')
      }
      await fetchList(
        { page: 1, pageSize: size.value, keyword: lastKeyword.value },
        { force: true },
      )
      return item
    } catch (err) {
      error.value = err
      throw err
    }
  }

  async function updateItem(classId: number, payload: Partial<ClassPayload>) {
    try {
      const result = await classApi.update(classId, payload)
      await fetchList(
        { page: page.value, pageSize: size.value, keyword: lastKeyword.value },
        { force: true },
      )
      return normalizeItem(result)
    } catch (err) {
      error.value = err
      throw err
    }
  }

  async function resetInviteCode(classId: number) {
    try {
      const result = await classApi.resetInviteCode(classId)
      await fetchDetail(classId, { force: true })
      await fetchList(
        { page: page.value, pageSize: size.value, keyword: lastKeyword.value },
        { force: true },
      )
      return normalizeResetInviteCodeResult(result)
    } catch (err) {
      error.value = err
      throw err
    }
  }

  async function deleteItem(classId: number) {
    try {
      const result = await classApi.deleteItem(classId)
      await fetchList(
        { page: 1, pageSize: size.value, keyword: lastKeyword.value },
        { force: true },
      )
      return normalizeActionResult(result, '班级已解散')
    } catch (err) {
      error.value = err
      throw err
    }
  }

  return {
    list,
    detail,
    isLoading,
    error,
    total,
    page,
    size,
    colleges,
    fetchList,
    fetchDetail,
    saveItem,
    updateItem,
    resetInviteCode,
    deleteItem,
  }
})
