<template>
  <div class="admin-grid">
    <section class="section-title">
      <h1>用户管理</h1>
      <p>
        按真实管理员接口维护学生、老师和后台管理员账号，完成用户的查询、创建、修改、删除与密码重置
      </p>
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
            placeholder="搜索姓名、学号/工号、手机号"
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
        <select v-model="filters.role" class="admin-select" @change="loadList(1)">
          <option value="">全部角色</option>
          <option value="1">学生</option>
          <option value="2">老师</option>
          <option value="3">管理员</option>
        </select>
        <select v-model="filters.status" class="admin-select">
          <option value="">全部状态</option>
          <option value="1">正常</option>
          <option value="0">禁用</option>
        </select>
        <button
          class="admin-button admin-button--secondary"
          type="button"
          @click="
            () => {
              filters.keyword = ''
              filters.role = ''
              filters.status = ''
              loadList(1)
            }
          "
        >
          重置
        </button>
        <button class="admin-button admin-button--primary" type="button" @click="openCreateModal">
          创建用户
        </button>
      </div>
    </section>

    <section class="surface-card">
      <DataState
        :loading="isLoading"
        :error="error"
        :empty="visibleRows.length === 0"
        loading-text="用户列表加载中..."
        error-text="用户列表加载失败"
        empty-text="暂无符合条件的用户数据"
        @retry="loadList(page)"
      >
        <div class="admin-table-wrapper">
          <table class="admin-table">
            <thead>
              <tr>
                <th>基础信息</th>
                <th>角色 / 状态</th>
                <th>学院 / 专业</th>
                <th>联系方式</th>
                <th>认证</th>
                <th>创建时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in visibleRows" :key="item.id">
                <td>
                  <strong>{{ item.name }}</strong>
                  <div class="subtle user-meta">
                    {{ item.studentId || '--' }} · 班级 {{ item.classId ?? '--' }}
                  </div>
                  <div class="subtle">{{ item.id_card }}</div>
                </td>
                <td>
                  <div class="stack-cell">
                    <StatusChip :label="roleLabelMap[item.role] ?? '未知'" tone="info" />
                    <StatusChip
                      :label="item.status === 1 ? '正常' : '禁用'"
                      :tone="item.status === 1 ? 'success' : 'danger'"
                    />
                  </div>
                </td>
                <td>
                  <strong>{{ item.college }}</strong>
                  <div class="subtle">{{ item.major }}</div>
                  <div v-if="item.role === 2" class="subtle">{{ item.title || '未填写职称' }}</div>
                </td>
                <td>
                  <div>{{ item.phone || '--' }}</div>
                  <div class="subtle">{{ item.email || '未填写邮箱' }}</div>
                </td>
                <td>
                  <StatusChip
                    :label="authStatusLabelMap[item.authStatus ?? 0] ?? '待认证'"
                    :tone="
                      (item.authStatus ?? 0) === 1
                        ? 'success'
                        : (item.authStatus ?? 0) === 2
                          ? 'danger'
                          : 'warning'
                    "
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
                      查看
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
                      @click="handleResetPassword(item)"
                    >
                      重置密码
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
      :title="editingItem ? '编辑用户' : '创建用户'"
      subtitle="表单字段已按后端真实接口收敛，老师账号会额外使用职称、授课专业与办公室字段"
      width="min(980px, calc(100vw - 32px))"
    >
      <form class="form-grid" @submit.prevent="submitForm">
        <div class="field">
          <label>姓名</label>
          <input v-model="form.name" class="admin-input" type="text" required />
          <p v-if="fieldError('name')" class="field__error">{{ fieldError('name') }}</p>
        </div>
        <div class="field">
          <label>角色</label>
          <select v-model.number="form.role" class="admin-select">
            <option :value="1">学生</option>
            <option :value="2">老师</option>
            <option :value="3">管理员</option>
          </select>
        </div>
        <div class="field">
          <label>身份证号</label>
          <input v-model="form.id_card" class="admin-input" type="text" required />
          <p v-if="fieldError('id_card')" class="field__error">{{ fieldError('id_card') }}</p>
        </div>
        <div class="field">
          <label>班级 ID</label>
          <input v-model.number="form.classId" class="admin-input" type="number" min="1" />
          <p v-if="fieldError('classId')" class="field__error">{{ fieldError('classId') }}</p>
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
          <label>手机号</label>
          <input v-model="form.phone" class="admin-input" type="text" />
          <p v-if="fieldError('phone')" class="field__error">{{ fieldError('phone') }}</p>
        </div>
        <div class="field">
          <label>邮箱</label>
          <input v-model="form.email" class="admin-input" type="email" />
          <p v-if="fieldError('email')" class="field__error">{{ fieldError('email') }}</p>
        </div>

        <template v-if="form.role === 2">
          <div class="field">
            <label>老师职称</label>
            <input v-model="form.title" class="admin-input" type="text" />
          </div>
          <div class="field">
            <label>授课专业</label>
            <input v-model="form.teachMajor" class="admin-input" type="text" />
          </div>
          <div class="field field--full">
            <label>办公室</label>
            <input v-model="form.office" class="admin-input" type="text" />
          </div>
        </template>

        <template v-if="editingItem">
          <div class="field">
            <label>账号状态</label>
            <select v-model.number="form.status" class="admin-select">
              <option :value="1">正常</option>
              <option :value="0">禁用</option>
            </select>
          </div>
          <div class="field">
            <label>认证状态</label>
            <select v-model.number="form.authStatus" class="admin-select">
              <option :value="0">未认证</option>
              <option :value="1">已认证</option>
              <option :value="2">实名失败</option>
            </select>
          </div>
        </template>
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
          {{ isSubmitting ? '提交中...' : editingItem ? '保存修改' : '立即创建' }}
        </button>
      </template>
    </BaseModal>

    <BaseModal v-model="detailOpen" title="用户详情" subtitle="查看当前用户在后台可见的完整资料">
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
import { useAdminUsersStore } from '@/stores/adminUsers'
import { useUiStore } from '@/stores/ui'
import { authStatusLabelMap, roleLabelMap, type UserItem, type UserPayload } from '@/types/admin'
import { formatCompactNumber, formatDateTime } from '@/utils/format'
import { email, idCard, mobile, positiveNumber, required } from '@/utils/validators'
import userIcon from '@/assets/icons/用户名.png'
import studentIcon from '@/assets/icons/学生.png'
import teacherIcon from '@/assets/icons/老师.png'
import forbidIcon from '@/assets/icons/禁用.png'
import resetIcon from '@/assets/icons/重置.png'

// 用户管理页：组合列表筛选、用户表单、详情弹窗和危险操作确认。
const usersStore = useAdminUsersStore()
const uiStore = useUiStore()
const { list, isLoading, error, total, page, size } = storeToRefs(usersStore)

const filters = reactive({
  keyword: '',
  role: '',
  status: '',
})

const modalOpen = ref(false)
const detailOpen = ref(false)
const editingItem = ref<UserItem | null>(null)
const detailItem = ref<UserItem | null>(null)

interface DetailItem {
  label: string
  value: string | number
  full?: boolean
}

const form = reactive<UserPayload>({
  name: '',
  role: 1,
  id_card: '',
  college: '',
  major: '',
  phone: '',
  email: '',
  classId: null,
  title: '',
  teachMajor: '',
  office: '',
  status: 1,
  authStatus: 0,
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
    name: [required('姓名')],
    id_card: [required('身份证号'), idCard()],
    college: [required('学院')],
    major: [required('专业')],
    phone: [mobile()],
    email: [email()],
    classId: [positiveNumber('班级 ID')],
  },
  onSubmit: persistForm,
})

// 状态筛选当前由前端二次过滤，关键字和角色仍走后端分页接口。
const visibleRows = computed(() =>
  list.value.filter((item) =>
    filters.status === '' ? true : String(item.status) === filters.status,
  ),
)

// 顶部指标基于当前页数据即时计算，避免额外统计接口依赖。
const metricCards = computed(() => {
  const students = list.value.filter((item) => item.role === 1).length
  const teachers = list.value.filter((item) => item.role === 2).length
  const admins = list.value.filter((item) => item.role === 3).length
  const disabledUsers = list.value.filter((item) => item.status === 0).length

  return [
    {
      title: '总用户数',
      value: formatCompactNumber(total.value),
      hint: '当前查询结果',
      tone: 'blue' as const,
      icon: userIcon,
    },
    {
      title: '学生账号',
      value: formatCompactNumber(students),
      hint: '按当前页统计',
      tone: 'green' as const,
      icon: studentIcon,
    },
    {
      title: '老师 / 管理员',
      value: `${formatCompactNumber(teachers)} / ${formatCompactNumber(admins)}`,
      hint: '教师与后台角色',
      tone: 'purple' as const,
      icon: teacherIcon,
    },
    {
      title: '禁用账号',
      value: formatCompactNumber(disabledUsers),
      hint: '需要人工关注',
      tone: 'red' as const,
      icon: forbidIcon,
    },
  ]
})

const detailItems = computed<DetailItem[]>(() => {
  if (!detailItem.value) {
    return []
  }

  return [
    { label: '姓名', value: detailItem.value.name },
    { label: '角色', value: roleLabelMap[detailItem.value.role] ?? '未知角色' },
    { label: '学号 / 工号', value: detailItem.value.studentId ?? '--' },
    { label: '身份证号', value: detailItem.value.id_card },
    { label: '学院', value: detailItem.value.college },
    { label: '专业', value: detailItem.value.major },
    { label: '班级 ID', value: detailItem.value.classId ?? '--' },
    { label: '实名认证', value: authStatusLabelMap[detailItem.value.authStatus ?? 0] ?? '待认证' },
    { label: '手机号', value: detailItem.value.phone ?? '--' },
    { label: '邮箱', value: detailItem.value.email ?? '--' },
    { label: '状态', value: detailItem.value.status === 1 ? '正常' : '禁用' },
    { label: '创建时间', value: formatDateTime(detailItem.value.createTime) },
    { label: '职称', value: detailItem.value.title ?? '--' },
    { label: '授课专业', value: detailItem.value.teachMajor ?? '--' },
    { label: '办公室', value: detailItem.value.office ?? '--', full: true },
  ]
})

/** 重置为创建用户时的默认表单状态。 */
function resetForm() {
  Object.assign(form, {
    name: '',
    role: 1,
    id_card: '',
    college: '',
    major: '',
    phone: '',
    email: '',
    classId: null,
    title: '',
    teachMajor: '',
    office: '',
    status: 1,
    authStatus: 0,
  })
}

function openCreateModal() {
  editingItem.value = null
  resetForm()
  modalOpen.value = true
}

function openEditModal(item: UserItem) {
  editingItem.value = item
  Object.assign(form, {
    name: item.name,
    role: item.role,
    id_card: item.id_card,
    college: item.college,
    major: item.major,
    phone: item.phone ?? '',
    email: item.email ?? '',
    classId: item.classId ?? null,
    title: item.title ?? '',
    teachMajor: item.teachMajor ?? '',
    office: item.office ?? '',
    status: item.status,
    authStatus: item.authStatus ?? 0,
  })
  modalOpen.value = true
}

function openDetailModal(item: UserItem) {
  detailItem.value = item
  detailOpen.value = true
}

/** 加载用户列表，失败时由全局 Toast 给出反馈。 */
async function loadList(nextPage = 1) {
  try {
    await usersStore.fetchList(
      {
        page: nextPage,
        pageSize: size.value,
        keyword: filters.keyword || undefined,
        role: filters.role ? Number(filters.role) : undefined,
      },
      { force: true },
    )
  } catch (loadError) {
    uiStore.push(loadError instanceof Error ? loadError.message : '用户列表加载失败', 'error')
  }
}

/** 创建或更新用户，并按老师/学生角色整理可选字段。 */
async function persistForm() {
  if (editingItem.value) {
    const ok = await uiStore.confirm({
      title: '确认保存用户修改？',
      message: `将更新 ${editingItem.value.name} 的账号资料、状态或认证信息，请确认变更无误`,
      confirmText: '保存修改',
      icon: userIcon,
    })

    if (!ok) {
      return
    }
  }

  try {
    const payload: UserPayload = {
      ...form,
      classId: form.classId ? Number(form.classId) : null,
      phone: form.phone || undefined,
      email: form.email || undefined,
      title: form.role === 2 ? form.title || undefined : undefined,
      teachMajor: form.role === 2 ? form.teachMajor || undefined : undefined,
      office: form.role === 2 ? form.office || undefined : undefined,
    }

    if (editingItem.value) {
      await usersStore.updateItem(editingItem.value.id, payload)
      uiStore.push('用户信息已更新', 'success')
    } else {
      const createPayload = { ...payload }
      delete createPayload.status
      delete createPayload.authStatus
      const result = await usersStore.saveItem(createPayload)
      uiStore.push(`用户已创建：${result.studentId}，默认密码 ${result.defaultPassword}`, 'success')
    }

    modalOpen.value = false
  } catch (submitError) {
    uiStore.push(submitError instanceof Error ? submitError.message : '用户保存失败', 'error')
  }
}

async function handleResetPassword(item: UserItem) {
  const ok = await uiStore.confirm({
    title: '确认重置密码？',
    message: `将为 ${item.name} 生成新的默认密码，原密码会立即失效`,
    confirmText: '重置密码',
    tone: 'danger',
    icon: resetIcon,
  })

  if (!ok) {
    return
  }

  try {
    const result = await usersStore.resetPassword(item.id)
    uiStore.push(`${result.message}，默认密码 ${result.defaultPassword}`, 'success')
  } catch (actionError) {
    uiStore.push(actionError instanceof Error ? actionError.message : '密码重置失败', 'error')
  }
}

async function handleDelete(item: UserItem) {
  const ok = await uiStore.confirm({
    title: '确认删除用户？',
    message: `将逻辑停用 ${item.name} 的账号，用户无法继续正常使用相关服务`,
    confirmText: '删除用户',
    tone: 'danger',
    icon: forbidIcon,
  })

  if (!ok) {
    return
  }

  try {
    const result = await usersStore.deleteItem(item.id)
    uiStore.push(result.message, 'success')
  } catch (actionError) {
    uiStore.push(actionError instanceof Error ? actionError.message : '用户删除失败', 'error')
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

.user-meta {
  margin-top: 6px;
}

.stack-cell {
  display: grid;
  gap: 8px;
  align-content: start;
}
</style>
