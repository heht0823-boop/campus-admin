<template>
  <div class="admin-grid">
    <section class="section-title">
      <h1>公告管理</h1>
      <p>统一维护公告标题、正文、分类、发布人和发布状态，并展示接口返回的浏览量与创建时间</p>
    </section>

    <section class="metric-grid">
      <MetricCard
        v-for="card in metricCards"
        :key="card.title"
        :title="card.title"
        :value="card.value"
        :hint="card.hint"
        :tone="card.tone"
        :icon-src="card.icon"
      />
    </section>

    <section class="surface-card">
      <div class="admin-toolbar">
        <div class="search-group">
          <input
            v-model="filters.keyword"
            class="admin-input toolbar-search"
            type="text"
            placeholder="搜索标题、内容、发布人"
            @blur="loadList(1)"
            @keyup.enter="loadList(1)"
          />
          <button
            class="admin-button admin-button--secondary search-btn"
            type="button"
            @click="loadList(1)"
          >
            搜索
          </button>
        </div>
        <select v-model="filters.type" class="admin-select" @change="loadList(1)">
          <option value="">全部分类</option>
          <option value="系统公告">系统公告</option>
          <option value="教务通知">教务通知</option>
          <option value="校园活动">校园活动</option>
        </select>
        <select v-model="filters.status" class="admin-select" @change="loadList(1)">
          <option value="">全部状态</option>
          <option value="1">已发布</option>
          <option value="0">已下架</option>
        </select>
        <button
          class="admin-button admin-button--secondary"
          type="button"
          @click="
            () => {
              filters.keyword = ''
              filters.type = ''
              filters.status = ''
              loadList(1)
            }
          "
        >
          重置
        </button>
        <button class="admin-button admin-button--primary" type="button" @click="openCreateModal">
          发布公告
        </button>
      </div>
    </section>

    <section class="surface-card">
      <DataState
        :loading="isLoading"
        :error="error"
        :empty="list.length === 0"
        loading-text="公告列表加载中..."
        error-text="公告列表加载失败"
        empty-text="暂无公告数据"
        @retry="loadList(page)"
      >
        <div class="admin-table-wrapper">
          <table class="admin-table">
            <thead>
              <tr>
                <th>公告信息</th>
                <th>分类</th>
                <th>发布人</th>
                <th>浏览量</th>
                <th>状态</th>
                <th>发布时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in list" :key="item.id">
                <td>
                  <strong>{{ item.title }}</strong>
                  <div class="subtle clamp-text">{{ item.content }}</div>
                </td>
                <td>
                  <StatusChip :label="item.type || '系统公告'" tone="info" />
                </td>
                <td>{{ item.publisher }}</td>
                <td>{{ formatCompactNumber(item.viewCount ?? 0) }}</td>
                <td>
                  <StatusChip
                    :label="item.status === 0 ? '已下架' : '已发布'"
                    :tone="item.status === 0 ? 'danger' : 'success'"
                  />
                </td>
                <td>{{ formatDateTime(item.createTime) }}</td>
                <td>
                  <div class="row-actions">
                    <button
                      class="admin-button admin-button--secondary"
                      type="button"
                      @click="openDetailModal(item)"
                    >
                      详情
                    </button>
                    <button
                      class="admin-button admin-button--secondary"
                      type="button"
                      @click="openEditModal(item)"
                    >
                      编辑
                    </button>
                    <button
                      class="admin-button admin-button--danger"
                      type="button"
                      @click="handleDelete(item)"
                    >
                      下架
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <TablePagination
          :page="page"
          :page-size="size"
          :total="total"
          :total-label="`共 ${formatCompactNumber(total)} 条记录`"
          @change="loadList"
        />
      </DataState>
    </section>

    <BaseModal
      v-model="modalOpen"
      :title="editingItem ? '编辑公告' : '发布公告'"
      subtitle="创建公告只提交文档要求的必要字段，公告状态调整放在编辑流程里处理"
      width="min(920px, calc(100vw - 32px))"
    >
      <form class="form-grid" @submit.prevent="submitForm">
        <div class="field">
          <label>公告分类</label>
          <input v-model="form.type" class="admin-input" type="text" />
        </div>
        <div class="field">
          <label>发布人</label>
          <input v-model="form.publisher" class="admin-input" type="text" required />
          <p v-if="fieldError('publisher')" class="field__error">{{ fieldError('publisher') }}</p>
        </div>
        <div class="field field--full">
          <label>公告标题</label>
          <input v-model="form.title" class="admin-input" type="text" required />
          <p v-if="fieldError('title')" class="field__error">{{ fieldError('title') }}</p>
        </div>
        <div class="field field--full">
          <label>公告内容</label>
          <RichTextEditor v-model="form.content" />
          <p v-if="fieldError('content')" class="field__error">{{ fieldError('content') }}</p>
        </div>
        <div v-if="editingItem" class="field">
          <label>发布状态</label>
          <select v-model.number="form.status" class="admin-select">
            <option :value="1">已发布</option>
            <option :value="0">已下架</option>
          </select>
        </div>
      </form>

      <template #footer="{ close }">
        <button class="admin-button admin-button--secondary" type="button" @click="close()">
          取消
        </button>
        <button
          class="admin-button admin-button--primary"
          type="button"
          :disabled="isSubmitting"
          @click="submitForm"
        >
          {{ isSubmitting ? '提交中...' : editingItem ? '保存公告' : '立即发布' }}
        </button>
      </template>
    </BaseModal>

    <BaseModal
      v-model="detailOpen"
      title="公告详情"
      subtitle="详情弹窗直接展示公告详情接口返回的全部核心字段"
    >
      <DetailGrid :items="detailItems" />
    </BaseModal>
  </div>
</template>
<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { storeToRefs } from 'pinia'
import BaseModal from '@/components/common/BaseModal.vue'
import DataState from '@/components/common/DataState.vue'
import DetailGrid from '@/components/common/DetailGrid.vue'
import MetricCard from '@/components/common/MetricCard.vue'
import RichTextEditor from '@/components/common/RichTextEditor.vue'
import StatusChip from '@/components/common/StatusChip.vue'
import TablePagination from '@/components/common/TablePagination.vue'
import { useAdminForm } from '@/composables/useAdminForm'
import { useAdminAnnouncementsStore } from '@/stores/adminAnnouncements'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import type { AnnouncementItem, AnnouncementPayload } from '@/types/admin'
import { formatCompactNumber, formatDateTime } from '@/utils/format'
import { required } from '@/utils/validators'
import announcementIcon from '@/assets/icons/公告统计.png'
import publishIcon from '@/assets/icons/发布.png'
import forbidIcon from '@/assets/icons/禁用.png'
import viewIcon from '@/assets/icons/浏览.png'

// 公告管理页：维护公告发布、编辑、下架和详情查看。
const announcementsStore = useAdminAnnouncementsStore()
const authStore = useAuthStore()
const uiStore = useUiStore()
const { list, detail, isLoading, error, total, page, size } = storeToRefs(announcementsStore)

const filters = reactive({
  keyword: '',
  type: '',
  status: '',
})

const modalOpen = ref(false)
const detailOpen = ref(false)
const editingItem = ref<AnnouncementItem | null>(null)

interface DetailItem {
  label: string
  value: string | number
  full?: boolean
  html?: boolean
}

const form = reactive<AnnouncementPayload>({
  type: '系统公告',
  title: '',
  content: '',
  publisher: authStore.user?.name || '管理员',
  status: 1,
})

const {
  fieldError,
  isSubmitting,
  submit: submitForm,
} = useAdminForm(form, {
  rules: {
    publisher: [required('发布人')],
    title: [required('公告标题')],
    content: [required('公告内容')],
  },
  onSubmit: persistForm,
})

// 公告指标基于当前页聚合，便于快速观察发布状态和浏览量。
const metricCards = computed(() => [
  {
    title: '公告总数',
    value: formatCompactNumber(total.value),
    hint: '当前查询结果',
    tone: 'blue' as const,
    icon: announcementIcon,
  },
  {
    title: '已发布',
    value: formatCompactNumber(list.value.filter((item) => item.status !== 0).length),
    hint: '当前页统计',
    tone: 'green' as const,
    icon: publishIcon,
  },
  {
    title: '已下架',
    value: formatCompactNumber(list.value.filter((item) => item.status === 0).length),
    hint: '逻辑下架状态',
    tone: 'red' as const,
    icon: forbidIcon,
  },
  {
    title: '累计浏览',
    value: formatCompactNumber(list.value.reduce((sum, item) => sum + (item.viewCount ?? 0), 0)),
    hint: '当前页浏览量汇总',
    tone: 'purple' as const,
    icon: viewIcon,
  },
])

const detailItems = computed<DetailItem[]>(() => {
  if (!detail.value) {
    return []
  }

  return [
    { label: '公告分类', value: detail.value.type || '系统公告' },
    { label: '发布人', value: detail.value.publisher },
    { label: '浏览量', value: formatCompactNumber(detail.value.viewCount ?? 0) },
    { label: '状态', value: detail.value.status === 0 ? '已下架' : '已发布' },
    { label: '发布时间', value: formatDateTime(detail.value.createTime), full: true },
    { label: '公告标题', value: detail.value.title, full: true },
    { label: '公告内容', value: detail.value.content, full: true, html: true },
  ]
})

/** 重置为发布公告时的默认表单状态。 */
function resetForm() {
  Object.assign(form, {
    type: '系统公告',
    title: '',
    content: '',
    publisher: authStore.user?.name || '管理员',
    status: 1,
  })
}

/** 拉取公告列表，支持关键字、分类和状态筛选。 */
async function loadList(nextPage = 1) {
  try {
    await announcementsStore.fetchList(
      {
        page: nextPage,
        pageSize: size.value,
        keyword: filters.keyword || undefined,
        type: filters.type || undefined,
        status: filters.status === '' ? undefined : Number(filters.status),
      },
      { force: true },
    )
  } catch (loadError) {
    uiStore.push(loadError instanceof Error ? loadError.message : '公告列表加载失败', 'error')
  }
}

function openCreateModal() {
  editingItem.value = null
  resetForm()
  modalOpen.value = true
}

function openEditModal(item: AnnouncementItem) {
  editingItem.value = item
  Object.assign(form, {
    type: item.type || '系统公告',
    title: item.title,
    content: item.content,
    publisher: item.publisher,
    status: item.status ?? 1,
  })
  modalOpen.value = true
}

async function openDetailModal(item: AnnouncementItem) {
  detailOpen.value = true
  try {
    await announcementsStore.fetchDetail(item.id, { force: true })
  } catch (loadError) {
    uiStore.push(loadError instanceof Error ? loadError.message : '公告详情加载失败', 'error')
  }
}

/** 创建或更新公告，编辑时会先确认发布状态变更。 */
async function persistForm() {
  if (editingItem.value) {
    const ok = await uiStore.confirm({
      title: '确认保存公告修改？',
      message: `将更新公告《${editingItem.value.title}》的内容、分类或发布状态`,
      confirmText: '保存公告',
      icon: publishIcon,
    })

    if (!ok) {
      return
    }
  }

  try {
    const payload: AnnouncementPayload = {
      ...form,
      type: form.type || '系统公告',
      publisher: form.publisher || authStore.user?.name || '管理员',
    }

    if (editingItem.value) {
      await announcementsStore.updateItem(editingItem.value.id, payload)
      uiStore.push('公告已更新', 'success')
    } else {
      const createPayload = { ...payload }
      delete createPayload.status
      await announcementsStore.saveItem(createPayload)
      uiStore.push('公告已发布', 'success')
    }

    modalOpen.value = false
  } catch (submitError) {
    uiStore.push(submitError instanceof Error ? submitError.message : '公告保存失败', 'error')
  }
}

async function handleDelete(item: AnnouncementItem) {
  const ok = await uiStore.confirm({
    title: '确认下架公告？',
    message: `公告《${item.title}》下架后将不再作为发布中公告展示`,
    confirmText: '下架公告',
    tone: 'danger',
    icon: forbidIcon,
  })

  if (!ok) {
    return
  }

  try {
    const result = await announcementsStore.deleteItem(item.id)
    uiStore.push(result.message, 'success')
  } catch (actionError) {
    uiStore.push(actionError instanceof Error ? actionError.message : '公告下架失败', 'error')
  }
}

onMounted(() => {
  loadList()
})
</script>

<style scoped lang="scss">
.toolbar-search {
  flex: 1 1 320px;
}

.clamp-text {
  margin-top: 6px;
  display: -webkit-box;
  line-clamp: 2;
  box-orient: vertical;
  overflow: hidden;
}
</style>
