import { ref } from 'vue'
import { defineStore } from 'pinia'
import * as announcementApi from '@/apis/adminAnnouncements'
import type { AnnouncementItem, AnnouncementListParams, AnnouncementPayload } from '@/types/admin'
import { normalizeActionResult, normalizeAnnouncementItem } from '@/utils/adminMappers'
import { normalizePagination } from '@/utils/apiNormalize'

/**
 * 公告管理 Store。
 *
 * 管理公告列表、详情、发布、编辑和下架流程。
 */
export const useAdminAnnouncementsStore = defineStore('admin-announcements', () => {
  const list = ref<AnnouncementItem[]>([])
  const detail = ref<AnnouncementItem | null>(null)
  const isLoading = ref(false)
  const error = ref<unknown>(null)
  const total = ref(0)
  const page = ref(1)
  const size = ref(20)
  const lastKeyword = ref('')
  const lastType = ref('')
  const lastStatus = ref<number | undefined>(undefined)

  /** 为公告记录补齐状态展示文案。 */
  function normalizeItem(item: unknown) {
    const normalizedItem = normalizeAnnouncementItem(item)

    return {
      ...normalizedItem,
      statusLabel: normalizedItem.status === 0 ? '已下架' : '发布中',
      typeLabel: normalizedItem.type || '系统公告',
    }
  }

  /** 拉取公告列表，支持关键字、分类和状态筛选缓存。 */
  async function fetchList(
    params: Partial<AnnouncementListParams> = {},
    options: { force?: boolean } = {},
  ) {
    const nextPage = params.page ?? page.value
    const nextPageSize = params.pageSize ?? size.value
    const nextKeyword = params.keyword ?? lastKeyword.value
    const nextType = params.type ?? lastType.value
    const nextStatus = params.status ?? lastStatus.value

    if (
      !options.force &&
      list.value.length > 0 &&
      nextPage === page.value &&
      nextPageSize === size.value &&
      nextKeyword === lastKeyword.value &&
      nextType === lastType.value &&
      nextStatus === lastStatus.value
    ) {
      return list.value
    }

    isLoading.value = true
    error.value = null

    try {
      const result = normalizePagination(
        await announcementApi.getList({
          page: nextPage,
          pageSize: nextPageSize,
          keyword: nextKeyword,
          type: nextType || undefined,
          status: nextStatus,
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
      lastType.value = nextType ?? ''
      lastStatus.value = nextStatus
      return list.value
    } catch (err) {
      error.value = err
      throw err
    } finally {
      isLoading.value = false
    }
  }

  async function fetchDetail(announcementId: number, options: { force?: boolean } = {}) {
    if (!options.force && detail.value?.id === announcementId) {
      return detail.value
    }

    isLoading.value = true
    error.value = null

    try {
      const result = await announcementApi.getDetail(announcementId)
      detail.value = normalizeItem(result)
      return detail.value
    } catch (err) {
      error.value = err
      throw err
    } finally {
      isLoading.value = false
    }
  }

  async function saveItem(payload: AnnouncementPayload) {
    try {
      const result = await announcementApi.save(payload)
      const item = normalizeItem(result)
      if (!item.id) {
        throw new Error('公告未发布成功，请确认后端数据')
      }
      await fetchList(
        {
          page: 1,
          pageSize: size.value,
          keyword: lastKeyword.value,
          type: lastType.value || undefined,
          status: lastStatus.value,
        },
        { force: true },
      )
      return item
    } catch (err) {
      error.value = err
      throw err
    }
  }

  async function updateItem(announcementId: number, payload: Partial<AnnouncementPayload>) {
    try {
      const result = await announcementApi.update(announcementId, payload)
      await fetchList(
        {
          page: page.value,
          pageSize: size.value,
          keyword: lastKeyword.value,
          type: lastType.value || undefined,
          status: lastStatus.value,
        },
        { force: true },
      )
      return normalizeItem(result)
    } catch (err) {
      error.value = err
      throw err
    }
  }

  async function deleteItem(announcementId: number) {
    try {
      const result = await announcementApi.deleteItem(announcementId)
      await fetchList(
        {
          page: 1,
          pageSize: size.value,
          keyword: lastKeyword.value,
          type: lastType.value || undefined,
          status: lastStatus.value,
        },
        { force: true },
      )
      return normalizeActionResult(result, '公告已下架')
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
    fetchList,
    fetchDetail,
    saveItem,
    updateItem,
    deleteItem,
  }
})
