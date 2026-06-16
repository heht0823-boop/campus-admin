import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import * as courseApi from '@/apis/adminCourses'
import type { CourseItem, CourseListParams, CoursePayload } from '@/types/admin'
import { courseTypeLabelMap } from '@/types/admin'
import { normalizeActionResult, normalizeCourseItem } from '@/utils/adminMappers'
import { normalizePagination } from '@/utils/apiNormalize'

/**
 * 课程管理 Store。
 *
 * 统一处理课程分页、详情、创建更新和删除，同时派生学院筛选项。
 */
export const useAdminCoursesStore = defineStore('admin-courses', () => {
  const list = ref<CourseItem[]>([])
  const detail = ref<CourseItem | null>(null)
  const isLoading = ref(false)
  const error = ref<unknown>(null)
  const total = ref(0)
  const page = ref(1)
  const size = ref(20)
  const lastKeyword = ref('')
  const lastType = ref<number | undefined>(undefined)

  // 从当前页课程数据提取学院候选项，页面无需重复计算。
  const colleges = computed(() => [
    ...new Set(list.value.map((item) => item.college).filter(Boolean)),
  ])

  /** 为课程记录补齐课程类型、容量和占用率等展示字段。 */
  function normalizeItem(item: unknown) {
    const normalizedItem = normalizeCourseItem(item)

    return {
      ...normalizedItem,
      typeLabel: courseTypeLabelMap[normalizedItem.type] ?? '未知',
      occupancyRate:
        normalizedItem.maxStudent &&
        normalizedItem.currentCount != null &&
        normalizedItem.maxStudent > 0
          ? Math.min(100, (normalizedItem.currentCount / normalizedItem.maxStudent) * 100)
          : 0,
      tagList:
        normalizedItem.tags
          ?.split(',')
          .map((tag) => tag.trim())
          .filter(Boolean) ?? [],
    }
  }

  /** 拉取课程列表，并在查询条件未变化时复用缓存。 */
  async function fetchList(
    params: Partial<CourseListParams> = {},
    options: { force?: boolean } = {},
  ) {
    const nextPage = params.page ?? page.value
    const nextPageSize = params.pageSize ?? size.value
    const nextKeyword = params.keyword ?? lastKeyword.value
    const nextType = params.type ?? lastType.value

    if (
      !options.force &&
      list.value.length > 0 &&
      nextPage === page.value &&
      nextPageSize === size.value &&
      nextKeyword === lastKeyword.value &&
      nextType === lastType.value
    ) {
      return list.value
    }

    isLoading.value = true
    error.value = null

    try {
      const result = normalizePagination(
        await courseApi.getList({
          page: nextPage,
          pageSize: nextPageSize,
          keyword: nextKeyword,
          type: nextType,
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
      lastType.value = nextType
      return list.value
    } catch (err) {
      error.value = err
      throw err
    } finally {
      isLoading.value = false
    }
  }

  async function fetchDetail(courseId: number, options: { force?: boolean } = {}) {
    if (!options.force && detail.value?.id === courseId) {
      return detail.value
    }

    isLoading.value = true
    error.value = null

    try {
      const result = await courseApi.getDetail(courseId)
      detail.value = normalizeItem(result)
      return detail.value
    } catch (err) {
      error.value = err
      throw err
    } finally {
      isLoading.value = false
    }
  }

  async function saveItem(payload: CoursePayload) {
    try {
      const result = await courseApi.save(payload)
      const item = normalizeItem(result)
      if (!item.id) {
        throw new Error('课程未创建成功，请确认后端数据')
      }
      await fetchList(
        { page: 1, pageSize: size.value, keyword: lastKeyword.value, type: lastType.value },
        { force: true },
      )
      return item
    } catch (err) {
      error.value = err
      throw err
    }
  }

  async function updateItem(courseId: number, payload: Partial<CoursePayload>) {
    try {
      const result = await courseApi.update(courseId, payload)
      await fetchList(
        {
          page: page.value,
          pageSize: size.value,
          keyword: lastKeyword.value,
          type: lastType.value,
        },
        { force: true },
      )
      return normalizeItem(result)
    } catch (err) {
      error.value = err
      throw err
    }
  }

  async function deleteItem(courseId: number) {
    try {
      const result = await courseApi.deleteItem(courseId)
      await fetchList(
        { page: 1, pageSize: size.value, keyword: lastKeyword.value, type: lastType.value },
        { force: true },
      )
      return normalizeActionResult(result, '删除课程成功')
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
    deleteItem,
  }
})
