<template>
  <div class="admin-grid">
    <section class="section-title">
      <h1>课程管理</h1>
      <p>管理课程基础资料、授课老师、标签与容量信息，详情页会读取真实课程排课字段并完整展示</p>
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
            placeholder="搜索课程名、学院、标签"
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
          <option value="">全部类型</option>
          <option value="1">必修</option>
          <option value="2">选修</option>
        </select>
        <button
          class="admin-button admin-button--secondary"
          type="button"
          @click="
            () => {
              filters.keyword = ''
              filters.type = ''
              loadList(1)
            }
          "
        >
          重置
        </button>
        <button class="admin-button admin-button--primary" type="button" @click="openCreateModal">
          创建课程
        </button>
      </div>
    </section>

    <section class="surface-card">
      <DataState
        :loading="isLoading"
        :error="error"
        :empty="list.length === 0"
        loading-text="课程列表加载中..."
        error-text="课程列表加载失败"
        empty-text="暂无课程数据"
        @retry="loadList(page)"
      >
        <div class="admin-table-wrapper">
          <table class="admin-table">
            <thead>
              <tr>
                <th>课程信息</th>
                <th>类型 / 学分</th>
                <th>授课老师</th>
                <th>学院</th>
                <th>容量进度</th>
                <th>创建时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in list" :key="item.id">
                <td>
                  <strong>{{ item.name }}</strong>
                  <div class="subtle course-tags">{{ item.tags || '暂无标签' }}</div>
                </td>
                <td>
                  <div>{{ courseTypeLabelMap[item.type] ?? '未知' }}</div>
                  <div class="subtle">{{ item.credit }} 学分</div>
                </td>
                <td>{{ item.teacherName || '未分配' }}</td>
                <td>{{ item.college }}</td>
                <td>
                  <div class="progress-meta">
                    <span
                      >{{ formatCompactNumber(item.currentCount ?? 0) }} /
                      {{ formatCompactNumber(item.maxStudent ?? 0) }}</span
                    >
                    <strong>{{
                      formatPercent(
                        item.maxStudent ? ((item.currentCount ?? 0) / item.maxStudent) * 100 : 0,
                      )
                    }}</strong>
                  </div>
                  <div class="progress-line">
                    <div
                      :style="{
                        width: `${item.maxStudent ? ((item.currentCount ?? 0) / item.maxStudent) * 100 : 0}%`,
                      }"
                    ></div>
                  </div>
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
                      删除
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
      :title="editingItem ? '编辑课程' : '创建课程'"
      subtitle="课程创建与更新统一走课程管理接口，老师关联优先使用老师用户 ID"
      width="min(980px, calc(100vw - 32px))"
    >
      <form class="form-grid" @submit.prevent="submitForm">
        <div class="field">
          <label>课程名称</label>
          <input v-model="form.name" class="admin-input" type="text" required />
          <p v-if="fieldError('name')" class="field__error">{{ fieldError('name') }}</p>
        </div>
        <div class="field">
          <label>课程类型</label>
          <select v-model.number="form.type" class="admin-select">
            <option :value="1">必修</option>
            <option :value="2">选修</option>
          </select>
        </div>
        <div class="field">
          <label>学分</label>
          <input
            v-model.number="form.credit"
            class="admin-input"
            type="number"
            min="0"
            step="0.5"
            required
          />
          <p v-if="fieldError('credit')" class="field__error">{{ fieldError('credit') }}</p>
        </div>
        <div class="field">
          <label>所属学院</label>
          <input v-model="form.college" class="admin-input" type="text" required />
          <p v-if="fieldError('college')" class="field__error">{{ fieldError('college') }}</p>
        </div>
        <div class="field">
          <label>授课老师</label>
          <select v-model.number="form.teacherUserId" class="admin-select">
            <option :value="null">暂不关联</option>
            <option v-for="teacher in teacherOptions" :key="teacher.value" :value="teacher.value">
              {{ teacher.label }}
            </option>
          </select>
        </div>
        <div class="field">
          <label>最大选课人数</label>
          <input v-model.number="form.maxStudent" class="admin-input" type="number" min="1" />
          <p v-if="fieldError('maxStudent')" class="field__error">{{ fieldError('maxStudent') }}</p>
        </div>
        <div class="field field--full">
          <label>标签</label>
          <input
            v-model="form.tags"
            class="admin-input"
            type="text"
            placeholder="多个标签请用逗号分隔"
          />
        </div>
        <div class="field field--full">
          <label>课程说明</label>
          <RichTextEditor v-model="form.description" />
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
          {{ isSubmitting ? '提交中...' : editingItem ? '保存课程' : '创建课程' }}
        </button>
      </template>
    </BaseModal>

    <BaseModal
      v-model="detailOpen"
      title="课程详情"
      subtitle="详情直接对接课程详情接口，支持排课信息完整展示"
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
import TablePagination from '@/components/common/TablePagination.vue'
import { useAdminForm } from '@/composables/useAdminForm'
import { useAdminCoursesStore } from '@/stores/adminCourses'
import { useAdminUsersStore } from '@/stores/adminUsers'
import { useUiStore } from '@/stores/ui'
import { courseTypeLabelMap, type CourseItem, type CoursePayload } from '@/types/admin'
import { formatCompactNumber, formatDateTime, formatPercent } from '@/utils/format'
import { minNumber, positiveNumber, required } from '@/utils/validators'
import courseIcon from '@/assets/icons/课程统计.png'
import optionIcon from '@/assets/icons/选修.png'
import occupancyIcon from '@/assets/icons/占用率.png'
import teacherIcon from '@/assets/icons/老师.png'
import forbidIcon from '@/assets/icons/禁用.png'

// 课程管理页：维护课程基础信息、老师关联、容量和富文本描述。
const coursesStore = useAdminCoursesStore()
const usersStore = useAdminUsersStore()
const uiStore = useUiStore()
const { list, detail, isLoading, error, total, page, size } = storeToRefs(coursesStore)

const filters = reactive({
  keyword: '',
  type: '',
})

const modalOpen = ref(false)
const detailOpen = ref(false)
const editingItem = ref<CourseItem | null>(null)
const teacherOptions = ref<Array<{ label: string; value: number }>>([])

interface DetailItem {
  label: string
  value: string | number
  full?: boolean
}

const form = reactive<CoursePayload>({
  name: '',
  type: 1,
  credit: 2,
  teacherUserId: null,
  college: '',
  maxStudent: null,
  description: '',
  tags: '',
})

const {
  fieldError,
  isSubmitting,
  submit: submitForm,
} = useAdminForm(form, {
  rules: {
    name: [required('课程名称')],
    credit: [minNumber('学分', 0)],
    college: [required('所属学院')],
    maxStudent: [positiveNumber('最大选课人数')],
  },
  onSubmit: persistForm,
})

// 当前页指标用于快速观察课程数量、选修占比和容量使用情况。
const metricCards = computed(() => {
  const electiveCount = list.value.filter((item) => item.type === 2).length
  const totalOccupancy = list.value.reduce((sum, item) => {
    if (!item.maxStudent || item.maxStudent <= 0 || item.currentCount == null) {
      return sum
    }

    return sum + (item.currentCount / item.maxStudent) * 100
  }, 0)
  const averageOccupancy = list.value.length ? totalOccupancy / list.value.length : 0

  return [
    {
      title: '课程总数',
      value: formatCompactNumber(total.value),
      hint: '当前查询结果',
      tone: 'blue' as const,
      icon: courseIcon,
    },
    {
      title: '选修课程',
      value: formatCompactNumber(electiveCount),
      hint: '当前页统计',
      tone: 'green' as const,
      icon: optionIcon,
    },
    {
      title: '平均占用率',
      value: formatPercent(averageOccupancy),
      hint: '按当前页计算',
      tone: 'orange' as const,
      icon: occupancyIcon,
    },
    {
      title: '已分配老师',
      value: formatCompactNumber(list.value.filter((item) => item.teacherName).length),
      hint: '支持老师用户 ID 关联',
      tone: 'purple' as const,
      icon: teacherIcon,
    },
  ]
})

const detailItems = computed<DetailItem[]>(() => {
  if (!detail.value) {
    return []
  }

  return [
    { label: '课程名称', value: detail.value.name },
    { label: '课程类型', value: courseTypeLabelMap[detail.value.type] ?? '未知' },
    { label: '学分', value: detail.value.credit },
    { label: '学院', value: detail.value.college },
    { label: '授课老师', value: detail.value.teacherName || '--' },
    { label: '老师用户 ID', value: detail.value.teacherUserId ?? '--' },
    {
      label: '容量',
      value: `${formatCompactNumber(detail.value.currentCount ?? 0)} / ${formatCompactNumber(detail.value.maxStudent ?? 0)}`,
    },
    { label: '标签', value: detail.value.tags || '--' },
    { label: '课程说明', value: detail.value.description || '暂无说明', full: true, html: true },
    {
      label: '排课信息',
      value: detail.value.timetables?.length
        ? detail.value.timetables
            .map(
              (item) =>
                `第${item.weekStart}-${item.weekEnd}周 周${item.weekday} ${item.section} ${item.location} ${item.semester}`,
            )
            .join('\n')
        : '暂无排课信息',
      full: true,
    },
    { label: '创建时间', value: formatDateTime(detail.value.createTime), full: true },
  ]
})

/** 重置为创建课程时的默认表单状态。 */
function resetForm() {
  Object.assign(form, {
    name: '',
    type: 1,
    credit: 2,
    teacherUserId: null,
    college: '',
    maxStudent: null,
    description: '',
    tags: '',
  })
}

/** 加载老师选项，用于课程授课老师关联。 */
async function loadTeachers() {
  try {
    const teachers = await usersStore.fetchTeachers()
    teacherOptions.value = teachers.map((item) => ({
      label: `${item.name} (${item.studentId ?? item.id})`,
      value: item.id,
    }))
  } catch {
    teacherOptions.value = []
  }
}

/** 拉取课程分页列表。 */
async function loadList(nextPage = 1) {
  try {
    await coursesStore.fetchList(
      {
        page: nextPage,
        pageSize: size.value,
        keyword: filters.keyword || undefined,
        type: filters.type ? Number(filters.type) : undefined,
      },
      { force: true },
    )
  } catch (loadError) {
    uiStore.push(loadError instanceof Error ? loadError.message : '课程列表加载失败', 'error')
  }
}
function openCreateModal() {
  editingItem.value = null
  resetForm()
  modalOpen.value = true
}

function openEditModal(item: CourseItem) {
  editingItem.value = item
  Object.assign(form, {
    name: item.name,
    type: item.type,
    credit: item.credit,
    teacherUserId: item.teacherUserId ?? null,
    college: item.college,
    maxStudent: item.maxStudent ?? null,
    description: item.description ?? '',
    tags: item.tags ?? '',
  })
  modalOpen.value = true
}

async function openDetailModal(item: CourseItem) {
  detailOpen.value = true
  try {
    await coursesStore.fetchDetail(item.id, { force: true })
  } catch (loadError) {
    uiStore.push(loadError instanceof Error ? loadError.message : '课程详情加载失败', 'error')
  }
}

/** 创建或更新课程，并整理容量、老师和标签字段。 */
async function persistForm() {
  if (editingItem.value) {
    const ok = await uiStore.confirm({
      title: '确认保存课程修改？',
      message: `将更新 ${editingItem.value.name} 的课程资料、老师关联或容量信息，请确认字段无误`,
      confirmText: '保存课程',
      icon: courseIcon,
    })

    if (!ok) {
      return
    }
  }

  try {
    const payload: CoursePayload = {
      ...form,
      teacherUserId: form.teacherUserId ? Number(form.teacherUserId) : null,
      maxStudent: form.maxStudent ? Number(form.maxStudent) : null,
      tags: form.tags || undefined,
      description: form.description || undefined,
    }

    if (editingItem.value) {
      await coursesStore.updateItem(editingItem.value.id, payload)
      uiStore.push('课程信息已更新', 'success')
    } else {
      await coursesStore.saveItem(payload)
      uiStore.push('课程已创建', 'success')
    }

    modalOpen.value = false
  } catch (submitError) {
    uiStore.push(submitError instanceof Error ? submitError.message : '课程保存失败', 'error')
  }
}

async function handleDelete(item: CourseItem) {
  const ok = await uiStore.confirm({
    title: '确认删除课程？',
    message: `将删除课程 ${item.name}，相关选课与排课展示可能受到影响`,
    confirmText: '删除课程',
    tone: 'danger',
    icon: forbidIcon,
  })

  if (!ok) {
    return
  }

  try {
    const result = await coursesStore.deleteItem(item.id)
    uiStore.push(result.message, 'success')
  } catch (actionError) {
    uiStore.push(actionError instanceof Error ? actionError.message : '课程删除失败', 'error')
  }
}

onMounted(() => {
  loadTeachers()
  loadList()
})
</script>
<style scoped lang="scss">
.toolbar-search {
  flex: 1 1 320px;
}

.course-tags {
  margin-top: 6px;
}

.progress-meta {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 8px;
}

.progress-line {
  height: 10px;
  border-radius: var(--radius-full);
  overflow: hidden;
  background: var(--color-surface-container);

  div {
    height: 100%;
    border-radius: inherit;
    background: linear-gradient(90deg, #346ef3 0%, #082145 100%);
  }
}
</style>
