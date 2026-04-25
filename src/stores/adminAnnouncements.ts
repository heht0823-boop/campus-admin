import { ref } from 'vue'
import { defineStore } from 'pinia'
import * as announcementApi from '@/apis/adminAnnouncements'
import type { AnnouncementItem, AnnouncementListParams, AnnouncementPayload } from '@/types/admin'

export const useAdminAnnouncementsStore = defineStore('admin-announcements', () => {
  const list = ref<AnnouncementItem[]>([])
  const detail = ref<AnnouncementItem | null>(null)
  const isLoading = ref(false)
  const error = ref<unknown>(null)
  const total = ref(0)
  const page = ref(1)
  const size = ref(20)
  const lastKeyword = ref('')

  function normalizeItem(item: AnnouncementItem) {
    return {
      ...item,
      statusLabel: item.status === 0 ? '已下架' : '发布中',
      typeLabel: item.type || '系统公告',
    }
  }

  async function fetchList(params: Partial<AnnouncementListParams> = {}, options: { force?: boolean } = {}) {
    const nextPage = params.page ?? page.value
    const nextPageSize = params.pageSize ?? size.value
    const nextKeyword = params.keyword ?? lastKeyword.value

    if (!options.force && list.value.length > 0 && nextPage === page.value && nextPageSize === size.value && nextKeyword === lastKeyword.value) {
      return list.value
    }

    isLoading.value = true
    error.value = null

    try {
      const result = await announcementApi.getList({ page: nextPage, pageSize: nextPageSize, keyword: nextKeyword })
      list.value = result.list.map(normalizeItem)
      total.value = result.total
      page.value = result.page
      size.value = result.pageSize
      lastKeyword.value = nextKeyword ?? ''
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
      await fetchList({ page: 1, pageSize: size.value, keyword: lastKeyword.value }, { force: true })
      return normalizeItem(result)
    } catch (err) {
      error.value = err
      throw err
    }
  }

  async function updateItem(announcementId: number, payload: Partial<AnnouncementPayload>) {
    try {
      const result = await announcementApi.update(announcementId, payload)
      await fetchList({ page: page.value, pageSize: size.value, keyword: lastKeyword.value }, { force: true })
      return normalizeItem(result)
    } catch (err) {
      error.value = err
      throw err
    }
  }

  async function deleteItem(announcementId: number) {
    try {
      const result = await announcementApi.deleteItem(announcementId)
      await fetchList({ page: 1, pageSize: size.value, keyword: lastKeyword.value }, { force: true })
      return result
    } catch (err) {
      error.value = err
      throw err
    }
  }

  return { list, detail, isLoading, error, total, page, size, fetchList, fetchDetail, saveItem, updateItem, deleteItem }
})
