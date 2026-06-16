<template>
  <div class="admin-grid">
    <section class="section-title">
      <h1>班级管理</h1>
      <p>维护班级主数据、班主任关联、邀请码与状态流转，所有字段均按真实管理端接口进行渲染和提交</p>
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
            placeholder="搜索班级名、学院、专业、学期"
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
        <select v-model="filters.college" class="admin-select" @change="loadList(1)">
          <option value="">全部学院</option>
          <option v-for="college in colleges" :key="college" :value="college">{{ college }}</option>
        </select>
        <button
          class="admin-button admin-button--secondary"
          type="button"
          @click="
            () => {
              filters.keyword = ''
              filters.college = ''
              loadList(1)
            }
          "
        >
          重置
        </button>
        <button class="admin-button admin-button--primary" type="button" @click="openCreateModal">
          创建班级
        </button>
      </div>
    </section>

    <section class="surface-card">
      <DataState
        :loading="isLoading"
        :error="error"
        :empty="list.length === 0"
        loading-text="班级列表加载中..."
        error-text="班级列表加载失败"
        empty-text="暂无符合条件的班级数据"
        @retry="loadList(page)"
      >
        <div class="admin-table-wrapper">
          <table class="admin-table">
            <thead>
              <tr>
                <th>班级信息</th>
                <th>学院 / 专业</th>
                <th>班主任</th>
                <th>邀请码</th>
                <th>人数 / 状态</th>
                <th>创建时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in list" :key="item.id">
                <td>
                  <strong>{{ item.name }}</strong>
                  <div class="subtle class-meta">{{ item.semester }}</div>
                </td>
                <td>
                  <strong>{{ item.college }}</strong>
                  <div class="subtle">{{ item.major }}</div>
                </td>
                <td>{{ item.teacherName || '未分配' }}</td>
                <td>
                  <strong>{{ item.inviteCode || '--' }}</strong>
                </td>
                <td>
                  <div>{{ formatCompactNumber(item.studentCount) }} 人</div>
                  <div class="subtle">
                    <StatusChip
                      :label="item.status === 1 ? '正常' : '解散'"
                      :tone="item.status === 1 ? 'success' : 'danger'"
                    />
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
                      class="admin-button admin-button--secondary"
                      type="button"
                      @click="handleResetInvite(item)"
                    >
                      重置邀请码
                    </button>
                    <button
                      class="admin-button admin-button--danger"
                      type="button"
                      @click="handleDelete(item)"
                    >
                      解散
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
      :title="editingItem ? '编辑班级' : '创建班级'"
      subtitle="创建与更新都支持老师用户 ID 关联；邀请码相关字段只在创建时提交给后端"
      width="min(980px, calc(100vw - 32px))"
    >
      <form class="form-grid" @submit.prevent="submitForm">
        <div class="field">
          <label>班级名称</label>
          <input v-model="form.name" class="admin-input" type="text" required />
          <p v-if="fieldError('name')" class="field__error">{{ fieldError('name') }}</p>
        </div>
        <div class="field">
          <label>学期</label>
          <input
            v-model="form.semester"
            class="admin-input"
            type="text"
            required
            placeholder="例如：2025-2026-1"
          />
          <p v-if="fieldError('semester')" class="field__error">{{ fieldError('semester') }}</p>
        </div>
        <div class="field">
          <label>学院</label>
          <input v-model="form.college" class="admin-input" type="text" required />
          <p v-if="fieldError('college')" class="field__error">{{ fieldError('college') }}</p>
        </div>
        <div class="field suggestion-field">
          <label>专业</label>
          <input v-model="form.major" class="admin-input" type="text" required />
          <div v-if="majorSuggestions.length" class="major-suggestions">
            <button
              v-for="major in majorSuggestions"
              :key="major"
              type="button"
              @mousedown.prevent="form.major = major"
            >
              <template v-for="segment in highlightKeyword(major, form.major)" :key="segment.text">
                <mark v-if="segment.matched">{{ segment.text }}</mark>
                <span v-else>{{ segment.text }}</span>
              </template>
            </button>
          </div>
          <p v-if="fieldError('major')" class="field__error">{{ fieldError('major') }}</p>
        </div>
        <div class="field">
          <label>班主任</label>
          <select v-model.number="form.teacherUserId" class="admin-select">
            <option :value="null">暂不关联</option>
            <option v-for="teacher in teacherOptions" :key="teacher.value" :value="teacher.value">
              {{ teacher.label }}
            </option>
          </select>
        </div>
        <div class="field">
          <label>班级头像</label>
          <div class="file-picker">
            <div class="file-picker__control">
              <img
                class="file-picker__preview"
                :src="avatarPreview || 'https:///default.png'"
                alt=""
              />
              <input
                class="admin-input"
                type="file"
                accept="image/*"
                @change="handleAvatarSelect"
              />
            </div>
            <p class="file-picker__hint">
              {{ avatarFileName || (form.avatar ? '已使用接口返回头像' : '请选择图片文件') }}
            </p>
          </div>
        </div>

        <template v-if="!editingItem">
          <div class="field">
            <label>邀请码使用上限</label>
            <input v-model.number="form.useLimit" class="admin-input" type="number" min="1" />
            <p v-if="fieldError('useLimit')" class="field__error">{{ fieldError('useLimit') }}</p>
          </div>
          <div class="field">
            <label>邀请码失效时间</label>
            <input v-model="form.expireTime" class="admin-input" type="datetime-local" />
          </div>
        </template>

        <div v-if="editingItem" class="field">
          <label>班级状态</label>
          <select v-model.number="form.status" class="admin-select">
            <option :value="1">正常</option>
            <option :value="0">解散</option>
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
          {{ isSubmitting ? '提交中...' : editingItem ? '保存修改' : '创建班级' }}
        </button>
      </template>
    </BaseModal>

    <BaseModal
      v-model="detailOpen"
      title="班级详情"
      subtitle="班级详情直接调用详情接口，展示邀请码和老师联系信息"
    >
      <DetailGrid :items="detailItems" />
    </BaseModal>
  </div>
</template>
<script setup lang="ts">
import { computed, onMounted, reactive, ref, toRef } from 'vue'
import { storeToRefs } from 'pinia'
import BaseModal from '@/components/common/BaseModal.vue'
import DataState from '@/components/common/DataState.vue'
import DetailGrid from '@/components/common/DetailGrid.vue'
import MetricCard from '@/components/common/MetricCard.vue'
import StatusChip from '@/components/common/StatusChip.vue'
import TablePagination from '@/components/common/TablePagination.vue'
import { useAdminForm } from '@/composables/useAdminForm'
import { useMajorSuggestions } from '@/composables/useMajorSuggestions'
import { useAdminClassesStore } from '@/stores/adminClasses'
import { useAdminUsersStore } from '@/stores/adminUsers'
import { useUiStore } from '@/stores/ui'
import type { ClassItem, ClassPayload } from '@/types/admin'
import { formatCompactNumber, formatDateTime } from '@/utils/format'
import { positiveNumber, required, semester } from '@/utils/validators'
import classIcon from '@/assets/icons/班级管理.png'
import studentIcon from '@/assets/icons/学生.png'
import teacherIcon from '@/assets/icons/老师.png'
import forbidIcon from '@/assets/icons/禁用.png'
import resetIcon from '@/assets/icons/重置.png'
import dissolveIcon from '@/assets/icons/解散.png'

// 班级管理页：维护班级资料、老师关联、头像上传和邀请码操作。
const classesStore = useAdminClassesStore()
const usersStore = useAdminUsersStore()
const uiStore = useUiStore()
const { list, detail, isLoading, error, total, page, size, colleges } = storeToRefs(classesStore)

const filters = reactive({
  keyword: '',
  college: '',
})

const modalOpen = ref(false)
const detailOpen = ref(false)
const editingItem = ref<ClassItem | null>(null)
const teacherOptions = ref<Array<{ label: string; value: number }>>([])
const avatarFileName = ref('')
const avatarPreview = ref('')

interface DetailItem {
  label: string
  value: string | number
  full?: boolean
}

const form = reactive<ClassPayload>({
  name: '',
  major: '',
  semester: '',
  college: '',
  avatar: '',
  avatarFile: null,
  teacherUserId: null,
  status: 1,
  useLimit: null,
  expireTime: '',
})

const { suggestions: majorSuggestions, highlightKeyword } = useMajorSuggestions(
  toRef(form, 'major'),
)

const {
  fieldError,
  isSubmitting,
  submit: submitForm,
} = useAdminForm(form, {
  rules: {
    name: [required('班级名称')],
    semester: [required('学期'), semester()],
    college: [required('学院')],
    major: [required('专业')],
    useLimit: [positiveNumber('邀请码使用上限')],
  },
  onSubmit: persistForm,
})

// 指标卡基于当前列表聚合，反映筛选后可见数据。
const metricCards = computed(() => {
  const totalStudents = list.value.reduce((sum, item) => sum + item.studentCount, 0)

  return [
    {
      title: '班级总数',
      value: formatCompactNumber(total.value),
      hint: '当前查询结果',
      tone: 'blue' as const,
      icon: classIcon,
    },
    {
      title: '覆盖学生',
      value: formatCompactNumber(totalStudents),
      hint: '当前列表学生总数',
      tone: 'green' as const,
      icon: studentIcon,
    },
    {
      title: '已分配老师',
      value: formatCompactNumber(list.value.filter((item) => item.teacherName).length),
      hint: '班主任已配置',
      tone: 'purple' as const,
      icon: teacherIcon,
    },
    {
      title: '已解散班级',
      value: formatCompactNumber(list.value.filter((item) => item.status === 0).length),
      hint: '逻辑解散状态',
      tone: 'red' as const,
      icon: forbidIcon,
    },
  ]
})

const detailItems = computed<DetailItem[]>(() => {
  if (!detail.value) {
    return []
  }

  return [
    { label: '班级名称', value: detail.value.name },
    { label: '专业', value: detail.value.major },
    { label: '学期', value: detail.value.semester },
    { label: '学院', value: detail.value.college },
    { label: '老师名称', value: detail.value.teacherName || '--' },
    { label: '老师用户 ID', value: detail.value.teacherUserId ?? '--' },
    { label: '老师联系手机', value: detail.value.teacherPhone || '--' },
    { label: '老师联系邮箱', value: detail.value.teacherEmail || '--' },
    { label: '学生人数', value: formatCompactNumber(detail.value.studentCount) },
    { label: '邀请码', value: detail.value.inviteCode || '--' },
    { label: '邀请码状态', value: detail.value.inviteStatus === 1 ? '有效' : '失效' },
    {
      label: '邀请码到期时间',
      value: detail.value.inviteExpireTime ? formatDateTime(detail.value.inviteExpireTime) : '--',
    },
    { label: '班级状态', value: detail.value.status === 1 ? '正常' : '解散' },
    { label: '创建时间', value: formatDateTime(detail.value.createTime) },
  ]
})

/** 重置为创建班级时的默认表单状态。 */
function resetForm() {
  if (avatarPreview.value.startsWith('blob:')) {
    URL.revokeObjectURL(avatarPreview.value)
  }
  avatarFileName.value = ''
  avatarPreview.value = ''
  Object.assign(form, {
    name: '',
    major: '',
    semester: '',
    college: '',
    avatar: '',
    avatarFile: null,
    teacherUserId: null,
    status: 1,
    useLimit: null,
    expireTime: '',
  })
}

/** 加载老师选项，用于班主任/负责人关联。 */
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

/** 拉取班级分页列表。 */
async function loadList(nextPage = 1) {
  try {
    await classesStore.fetchList(
      {
        page: nextPage,
        pageSize: size.value,
        keyword: filters.keyword || undefined,
        college: filters.college || undefined,
      },
      { force: true },
    )
  } catch (loadError) {
    uiStore.push(loadError instanceof Error ? loadError.message : '班级列表加载失败', 'error')
  }
}
function openCreateModal() {
  editingItem.value = null
  resetForm()
  modalOpen.value = true
}

function openEditModal(item: ClassItem) {
  if (avatarPreview.value.startsWith('blob:')) {
    URL.revokeObjectURL(avatarPreview.value)
  }
  avatarFileName.value = ''
  avatarPreview.value = item.avatar ?? ''
  editingItem.value = item
  Object.assign(form, {
    name: item.name,
    major: item.major,
    semester: item.semester,
    college: item.college,
    avatar: item.avatar ?? '',
    avatarFile: null,
    teacherUserId: item.teacherUserId ?? null,
    status: item.status,
    useLimit: null,
    expireTime: '',
  })
  modalOpen.value = true
}

async function openDetailModal(item: ClassItem) {
  detailOpen.value = true
  try {
    await classesStore.fetchDetail(item.id, { force: true })
  } catch (loadError) {
    uiStore.push(loadError instanceof Error ? loadError.message : '班级详情加载失败', 'error')
  }
}

/** 选择班级头像文件，实际上传由保存接口处理。 */
function handleAvatarSelect(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]

  if (avatarPreview.value.startsWith('blob:')) {
    URL.revokeObjectURL(avatarPreview.value)
  }

  if (!file) {
    avatarFileName.value = ''
    avatarPreview.value = editingItem.value?.avatar ?? ''
    form.avatarFile = null
    return
  }

  avatarFileName.value = file.name
  avatarPreview.value = URL.createObjectURL(file)
  form.avatarFile = file
}

/** 创建或更新班级，并按接口要求整理头像和邀请码字段。 */
async function persistForm() {
  if (editingItem.value) {
    const ok = await uiStore.confirm({
      title: '确认保存班级修改？',
      message: `将更新 ${editingItem.value.name} 的班级资料、班主任或状态，请确认字段无误`,
      confirmText: '保存修改',
      icon: classIcon,
    })

    if (!ok) {
      return
    }
  }

  try {
    const payload: ClassPayload = {
      ...form,
      teacherUserId: form.teacherUserId ? Number(form.teacherUserId) : null,
      avatar: form.avatar || undefined,
      avatarFile: form.avatarFile ?? null,
      useLimit: form.useLimit ? Number(form.useLimit) : undefined,
      expireTime: form.expireTime || undefined,
    }

    if (editingItem.value) {
      await classesStore.updateItem(editingItem.value.id, payload)
      uiStore.push('班级信息已更新', 'success')
    } else {
      const createPayload = { ...payload }
      delete createPayload.status
      const result = await classesStore.saveItem(createPayload)
      uiStore.push(`班级已创建，邀请码 ${result.inviteCode || '已生成'}`, 'success')
    }

    modalOpen.value = false
  } catch (submitError) {
    uiStore.push(submitError instanceof Error ? submitError.message : '班级保存失败', 'error')
  }
}

async function handleResetInvite(item: ClassItem) {
  const ok = await uiStore.confirm({
    title: '确认重置邀请码？',
    message: `重置后 ${item.name} 的旧邀请码将不可继续使用，请同步通知相关人员`,
    confirmText: '重置邀请码',
    tone: 'danger',
    icon: resetIcon,
  })

  if (!ok) {
    return
  }

  try {
    const result = await classesStore.resetInviteCode(item.id)
    uiStore.push(`邀请码已重置，新邀请码 ${result.inviteCode}`, 'success')
  } catch (actionError) {
    uiStore.push(actionError instanceof Error ? actionError.message : '邀请码重置失败', 'error')
  }
}

async function handleDelete(item: ClassItem) {
  const ok = await uiStore.confirm({
    title: '确认解散班级？',
    message: `将解散 ${item.name}，班级状态会变为不可用，请谨慎操作`,
    confirmText: '解散班级',
    tone: 'danger',
    icon: dissolveIcon,
  })

  if (!ok) {
    return
  }

  try {
    const result = await classesStore.deleteItem(item.id)
    uiStore.push(result.message, 'success')
  } catch (actionError) {
    uiStore.push(actionError instanceof Error ? actionError.message : '班级删除失败', 'error')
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

.class-meta {
  margin-top: 6px;
}
</style>
