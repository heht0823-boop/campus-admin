<template>
  <div class="admin-grid">
    <section class="page-intro">
      <p>集中处理课表、选课、考试、成绩、评教、反馈与校园卡业务，关键操作均留有状态记录。</p>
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

    <section class="surface-card operations-tabs">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        class="operations-tab"
        :class="{ 'is-active': activeTab === tab.key }"
        type="button"
        @click="switchTab(tab.key)"
      >
        <span class="admin-icon"><img :src="tab.icon" alt="" /></span>
        {{ tab.label }}
      </button>
    </section>

    <section class="surface-card">
      <div class="admin-toolbar">
        <div class="search-group" v-if="activeConfig.keyword">
          <input
            v-model="filters.keyword"
            class="admin-input toolbar-search"
            type="text"
            :placeholder="activeConfig.keyword"
            @blur="loadActive(1)"
            @keyup.enter="loadActive(1)"
          />
          <button
            class="admin-button admin-button--secondary search-btn"
            type="button"
            @click="loadActive(1)"
          >
            搜索
          </button>
        </div>
        <input
          v-if="activeConfig.courseFilter"
          v-model.number="filters.courseId"
          class="admin-input compact-input"
          type="number"
          min="1"
          placeholder="课程 ID"
          @change="loadActive(1)"
        />
        <input
          v-if="activeConfig.studentFilter"
          v-model.number="filters.studentId"
          class="admin-input compact-input"
          type="number"
          min="1"
          placeholder="学生用户 ID"
          @change="loadActive(1)"
        />
        <select
          v-if="activeConfig.semesterFilter"
          v-model="filters.semester"
          class="admin-select compact-input"
          @change="loadActive(1)"
        >
          <option value="">全部学期</option>
          <option v-for="option in semesterOptions" :key="option.value" :value="option.value">
            {{ option.label }}
          </option>
        </select>
        <select
          v-if="activeConfig.statusOptions"
          v-model="filters.status"
          class="admin-select compact-input"
          @change="loadActive(1)"
        >
          <option value="">全部状态</option>
          <option
            v-for="option in activeConfig.statusOptions"
            :key="option.value"
            :value="option.value"
          >
            {{ option.label }}
          </option>
        </select>
        <button class="admin-button admin-button--secondary" type="button" @click="resetFilters">
          重置
        </button>
        <button
          v-if="activeConfig.createLabel"
          class="admin-button admin-button--primary"
          type="button"
          @click="openCreateModal"
        >
          {{ activeConfig.createLabel }}
        </button>
        <button
          v-if="activeTab === 'scores'"
          class="admin-button admin-button--secondary"
          type="button"
          @click="handlePublishScores"
        >
          发布成绩
        </button>
        <button
          v-if="activeTab === 'scores'"
          class="admin-button admin-button--secondary"
          type="button"
          @click="handleRecalculateScores"
        >
          重算成绩
        </button>
      </div>
    </section>

    <section class="surface-card">
      <DataState
        :loading="isLoading"
        :error="error"
        :empty="rows.length === 0"
        :loading-text="`${activeConfig.label}加载中...`"
        :error-text="`${activeConfig.label}加载失败`"
        :empty-text="`暂无${activeConfig.label}数据`"
        @retry="loadActive(page)"
      >
        <div class="admin-table-wrapper">
          <table class="admin-table">
            <thead>
              <tr>
                <th v-for="column in activeConfig.columns" :key="column.key">{{ column.label }}</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in rows" :key="row.id">
                <td v-for="column in activeConfig.columns" :key="column.key">
                  <StatusChip
                    v-if="column.status"
                    :label="statusLabel(column.status, valueOf(row, column.key))"
                    :tone="statusTone(column.status, valueOf(row, column.key))"
                  />
                  <template v-else>
                    <strong v-if="column.strong">{{ formatCell(row, column.key) }}</strong>
                    <span v-else>{{ formatCell(row, column.key) }}</span>
                  </template>
                  <div v-if="column.subKey" class="subtle">
                    {{ formatCell(row, column.subKey) }}
                  </div>
                </td>
                <td>
                  <div class="row-actions">
                    <button
                      class="admin-button admin-button--secondary"
                      type="button"
                      @click="openDetailModal(row)"
                    >
                      查看
                    </button>
                    <button
                      v-if="activeConfig.editable"
                      class="admin-button admin-button--secondary"
                      type="button"
                      @click="openEditModal(row)"
                    >
                      编辑
                    </button>
                    <button
                      v-if="activeTab === 'selections'"
                      class="admin-button admin-button--danger"
                      type="button"
                      @click="handleCancelSelection(row)"
                    >
                      撤销
                    </button>
                    <button
                      v-if="activeTab === 'feedbacks'"
                      class="admin-button admin-button--secondary"
                      type="button"
                      @click="openFeedbackReply(row)"
                    >
                      回复
                    </button>
                    <button
                      v-if="activeTab === 'cards'"
                      class="admin-button admin-button--secondary"
                      type="button"
                      @click="openCardAdjust(row)"
                    >
                      调整
                    </button>
                    <button
                      v-if="activeConfig.deletable"
                      class="admin-button admin-button--danger"
                      type="button"
                      @click="handleDelete(row)"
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
          @change="loadActive"
        />
      </DataState>
    </section>

    <BaseModal
      v-model="modalOpen"
      :title="modalTitle"
      subtitle="字段与接口文档保持一致，提交前会按当前业务类型整理请求体"
      width="min(980px, calc(100vw - 32px))"
    >
      <BatchConfigModal
        v-if="batchConfigVisible"
        ref="batchConfigRef"
        :class-options="classOptions"
        :selected-class-ids="batchSelectedIds"
        :default-config="batchDefaultConfig"
        :mode="batchMode"
        :course-name="batchCourseName"
        :semester="batchSemester"
        @confirm="handleBatchConfirm"
        @cancel="cancelBatchConfig"
      />

      <form v-else class="form-grid" @submit.prevent="submitModal">
        <template v-if="formType === 'timetables'">
          <SelectField
            v-model.number="timetableForm.courseId"
            label="课程"
            :options="courseOptions"
            required
          />
          <SelectField
            v-model="timetableForm.semester"
            label="学期"
            :options="semesterOptions"
            value-mode="value"
            required
          />
          <MultiSelectTable v-model="timetableClassIds" label="班级" :options="classOptions" />
          <div v-if="timetableClassIds.length > 1" class="field field--full batch-trigger-row">
            <button
              class="admin-button admin-button--secondary"
              type="button"
              @click="showBatchConfig('timetable')"
            >
              批量配置（{{ timetableClassIds.length }} 个班级）
            </button>
          </div>
          <FieldInput
            v-model.number="timetableForm.weekStart"
            label="开始周"
            type="number"
            required
          />
          <FieldInput
            v-model.number="timetableForm.weekEnd"
            label="结束周"
            type="number"
            required
          />
          <FieldInput v-model.number="timetableForm.weekday" label="星期" type="number" required />
          <FieldInput v-model="timetableForm.section" label="节次" required />
          <FieldInput v-model="timetableForm.location" label="上课地点" full />
        </template>

        <template v-else-if="formType === 'selections'">
          <SelectField
            v-model.number="selectionForm.courseId"
            label="课程"
            :options="courseOptions"
            required
          />
          <SelectField
            v-model="selectionForm.semester"
            label="学期"
            :options="semesterOptions"
            value-mode="value"
          />
          <MultiSelectTable
            v-model="selectionClassIds"
            label="按班级批量绑定"
            :options="classOptions"
          />
          <MultiSelectTable
            v-model="selectionUserIds"
            label="按学生绑定"
            :options="studentOptions"
          />
        </template>

        <template v-else-if="formType === 'exams'">
          <SelectField
            v-model.number="examForm.courseId"
            label="课程"
            :options="courseOptions"
            required
          />
          <FieldInput v-model="examForm.examDate" label="考试日期" type="date" required />
          <FieldInput
            v-model="examForm.examTime"
            label="考试时间"
            placeholder="09:00-11:00"
            required
          />
          <FieldInput v-model="examForm.location" label="考试地点" required />
          <MultiSelectTable v-model="examClassIds" label="考试班级" :options="classOptions" />
          <div v-if="examClassIds.length > 1" class="field field--full batch-trigger-row">
            <button
              class="admin-button admin-button--secondary"
              type="button"
              @click="showBatchConfig('exam')"
            >
              批量配置（{{ examClassIds.length }} 个班级）
            </button>
          </div>
        </template>

        <template v-else-if="formType === 'scores'">
          <SelectField
            v-model.number="scoreForm.userId"
            label="学生"
            :options="scoreStudentOptions"
            value-mode="user"
            required
          />
          <SelectField
            v-model.number="scoreForm.courseId"
            label="课程"
            :options="courseOptions"
            required
          />
          <SelectField
            v-model="scoreForm.semester"
            label="学期"
            :options="semesterOptions"
            value-mode="value"
            required
          />
          <FieldInput v-model.number="scoreForm.score" label="总评成绩" type="number" />
          <FieldInput v-model.number="scoreForm.gpa" label="GPA" type="number" step="0.1" />
          <FieldInput v-model.number="scoreForm.credit" label="学分" type="number" step="0.5" />
          <FieldInput v-model.number="scoreForm.usualScore" label="平时成绩" type="number" />
          <FieldInput v-model.number="scoreForm.midScore" label="期中成绩" type="number" />
          <FieldInput v-model.number="scoreForm.finalScore" label="期末成绩" type="number" />
          <FieldInput
            v-model.number="scoreForm.usualWeight"
            label="平时权重"
            type="number"
            step="0.1"
          />
          <FieldInput
            v-model.number="scoreForm.midWeight"
            label="期中权重"
            type="number"
            step="0.1"
          />
          <FieldInput
            v-model.number="scoreForm.finalWeight"
            label="期末权重"
            type="number"
            step="0.1"
          />
          <FieldInput v-model.number="scoreForm.classRank" label="班级排名" type="number" />
          <FieldInput v-model="scoreForm.teacherComment" label="教师评语" full />
        </template>

        <template v-else-if="formType === 'evaluations'">
          <SelectField
            v-model.number="evaluationForm.courseId"
            label="课程"
            :options="courseOptions"
            required
          />
          <SelectField
            v-model="evaluationForm.semester"
            label="学期"
            :options="semesterOptions"
            value-mode="value"
            required
          />
          <MultiSelectTable v-model="evaluationClassIds" label="指定班级" :options="classOptions" />
          <MultiSelectTable
            v-model="evaluationStudentIds"
            label="指定学生"
            :options="studentOptions"
          />
        </template>

        <template v-else-if="formType === 'feedbacks'">
          <FieldInput v-model="feedbackForm.handleDepartment" label="处理部门" />
          <FieldInput
            v-model.number="feedbackForm.handleUserId"
            label="处理人用户 ID"
            type="number"
          />
          <FieldInput v-model="feedbackForm.handleContent" label="回复内容" full />
          <div class="field">
            <label>处理状态</label>
            <select v-model.number="feedbackForm.status" class="admin-select">
              <option :value="1">处理中</option>
              <option :value="2">已解决</option>
              <option :value="3">关闭</option>
            </select>
          </div>
        </template>

        <template v-else-if="formType === 'cards'">
          <FieldInput v-model.number="cardForm.userId" label="用户 ID" type="number" required />
          <FieldInput v-model="cardForm.cardNo" label="卡号" placeholder="留空则后端自动生成" />
          <FieldInput
            v-model.number="cardForm.balance"
            label="初始余额"
            type="number"
            step="0.01"
          />
          <div class="field">
            <label>状态</label>
            <select v-model.number="cardForm.status" class="admin-select">
              <option :value="1">正常</option>
              <option :value="2">挂失</option>
            </select>
          </div>
        </template>

        <template v-else-if="formType === 'messages'">
          <div class="field">
            <label>发送方式</label>
            <select v-model="messageBroadcast" class="admin-select">
              <option value="single">单人消息</option>
              <option value="broadcast">广播消息</option>
            </select>
          </div>
          <div v-if="messageBroadcast === 'single'" class="field">
            <label>接收人</label>
            <select v-model="messageForm.userIdentifier" class="admin-select">
              <option value="">请选择用户或输入标识符</option>
              <option v-for="user in studentOptions" :key="user.id" :value="user.label">
                {{ user.label }} ({{ user.studentId || '无学号' }})
              </option>
              <option v-for="user in teacherOptions" :key="user.id" :value="user.label">
                {{ user.label }} ({{ user.studentId || '无工号' }})
              </option>
            </select>
            <p class="field-hint">支持输入：用户名、手机号、身份证号或学号/工号</p>
          </div>
          <FieldInput
            v-else
            v-model="messageUserIds"
            label="指定用户 ID"
            placeholder="可选，多个 ID 用逗号分隔"
          />
          <FieldInput
            v-if="messageBroadcast === 'broadcast'"
            v-model.number="messageForm.role"
            label="角色"
            type="number"
            placeholder="1学生 2老师 3管理员"
          />
          <SelectField
            v-if="messageBroadcast === 'broadcast'"
            v-model.number="messageForm.classId"
            label="班级"
            :options="classOptions"
          />
          <div class="field">
            <label>消息类型</label>
            <select v-model.number="messageForm.type" class="admin-select">
              <option :value="1">系统</option>
              <option :value="2">订单</option>
              <option :value="3">互动</option>
            </select>
          </div>
          <FieldInput v-model="messageForm.title" label="标题" required />
          <div class="field field--full">
            <label>内容</label>
            <RichTextEditor v-model="messageForm.content" />
          </div>
          <FieldInput v-model.number="messageForm.relatedId" label="关联业务 ID" type="number" />
          <div v-if="messageBroadcast === 'broadcast'" class="field field--full preview-row">
            <button
              class="admin-button admin-button--secondary"
              type="button"
              @click="handlePreviewMessageTargets"
            >
              预览接收人
            </button>
            <span v-if="messagePreview">预计 {{ messagePreview.total }} 人</span>
          </div>
        </template>

        <template v-else-if="formType === 'businesses'">
          <FieldInput v-model="feedbackForm.handleDepartment" label="模块类型" required />
          <div class="field">
            <label>内容状态</label>
            <select v-model.number="feedbackForm.status" class="admin-select">
              <option :value="1">正常/上架</option>
              <option :value="0">下架/删除</option>
            </select>
          </div>
        </template>

        <template v-else-if="formType === 'orders'">
          <div class="field">
            <label>订单状态</label>
            <select v-model.number="feedbackForm.status" class="admin-select">
              <option v-for="option in orderStatusOptions" :key="option.value" :value="option.value">
                {{ option.label }}
              </option>
            </select>
          </div>
          <p class="order-status-tip">
            支付状态由付款方通过校园卡支付自动变更，管理员仅可调整订单流转状态；取消已支付订单会自动退款至付款方校园卡。
          </p>
        </template>

        <template v-else-if="formType === 'card-adjust'">
          <FieldInput
            v-model.number="cardAdjustForm.amount"
            label="调整金额"
            type="number"
            step="0.01"
            required
          />
          <div class="field">
            <label>调整类型</label>
            <select v-model.number="cardAdjustForm.type" class="admin-select">
              <option :value="1">增加</option>
              <option :value="2">扣减</option>
            </select>
          </div>
          <FieldInput v-model="cardAdjustForm.location" label="地点" />
          <FieldInput v-model="cardAdjustForm.orderNo" label="调整单号" />
        </template>
      </form>

      <template #footer="{ close }">
        <template v-if="batchConfigVisible">
          <button
            class="admin-button admin-button--secondary"
            type="button"
            @click="cancelBatchConfig"
          >
            返回表单
          </button>
          <button
            class="admin-button admin-button--primary"
            type="button"
            @click="batchConfigRef?.handleConfirm()"
          >
            确认配置，开始提交 ({{ batchSelectedIds.length }} 条)
          </button>
        </template>
        <template v-else>
          <button class="admin-button admin-button--secondary" type="button" @click="close()">
            取消
          </button>
          <button class="admin-button admin-button--primary" type="button" @click="submitModal">
            提交
          </button>
        </template>
      </template>
    </BaseModal>

    <BaseModal
      v-model="detailOpen"
      :title="`${activeConfig.label}详情`"
      subtitle="按当前接口响应字段展示"
    >
      <DetailGrid :items="detailItems" />
    </BaseModal>

    <BaseModal
      v-model="batchProgressOpen"
      title="批量提交进度"
      :close-on-backdrop="false"
      :close-on-esc="false"
    >
      <div class="batch-progress-body">
        <div class="batch-progress-bar-wrap">
          <div class="batch-progress-bar">
            <div class="batch-progress-fill" :style="{ width: batchProgressPercent + '%' }"></div>
          </div>
          <span class="batch-progress-text">
            {{ batchProgressDone }} / {{ batchProgressTotal }}
          </span>
        </div>
        <div v-if="batchProgressDone >= batchProgressTotal" class="batch-results">
          <div v-if="batchFailures.length > 0" class="batch-results-failures">
            <h4>提交失败 ({{ batchFailures.length }} 条)</h4>
            <ul>
              <li v-for="(item, idx) in batchFailures" :key="idx">
                <strong>{{ item.className }}</strong
                >: {{ item.reason }}
              </li>
            </ul>
          </div>
          <div v-if="batchSuccesses.length > 0" class="batch-results-successes">
            <h4>提交成功 ({{ batchSuccesses.length }} 条)</h4>
            <ul>
              <li v-for="(item, idx) in batchSuccesses" :key="idx">
                {{ item.className }}
              </li>
            </ul>
          </div>
        </div>
      </div>
      <template #footer="{ close }">
        <button
          class="admin-button admin-button--primary"
          type="button"
          :disabled="batchProgressDone < batchProgressTotal"
          @click="closeBatchProgress(close)"
        >
          {{ batchProgressDone >= batchProgressTotal ? '关闭' : '提交中...' }}
        </button>
      </template>
    </BaseModal>
  </div>
</template>

<script setup lang="ts">
import { computed, defineComponent, h, onMounted, reactive, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import BaseModal from '@/components/common/BaseModal.vue'
import BatchConfigModal from '@/components/common/BatchConfigModal.vue'
import type {
  ExamBatchRow,
  ExamDefaultConfig,
  TimetableBatchRow,
  TimetableDefaultConfig,
} from '@/components/common/BatchConfigModal.vue'
import DataState from '@/components/common/DataState.vue'
import DetailGrid from '@/components/common/DetailGrid.vue'
import MetricCard from '@/components/common/MetricCard.vue'
import MultiSelectTable from '@/components/common/MultiSelectTable.vue'
import RichTextEditor from '@/components/common/RichTextEditor.vue'
import StatusChip from '@/components/common/StatusChip.vue'
import TablePagination from '@/components/common/TablePagination.vue'
import { useAdminOperationsStore, type OperationsTab } from '@/stores/adminOperations'
import { useUiStore } from '@/stores/ui'
import {
  cardStatusLabelMap,
  feedbackStatusLabelMap,
  messageTypeLabelMap,
  selectionStatusLabelMap,
  type CardPayload,
  type ExamPayload,
  type MessagePayload,
  type OptionItem,
  type ScorePayload,
  type TimetablePayload,
} from '@/types/admin'
import { formatCompactNumber, formatDateTime } from '@/utils/format'
import courseIcon from '@/assets/icons/课程管理.png'
import selectionIcon from '@/assets/icons/选修.png'
import scoreIcon from '@/assets/icons/成绩.png'
import feedbackIcon from '@/assets/icons/公告统计.png'
import cardIcon from '@/assets/icons/用户.png'
import messageIcon from '@/assets/icons/公告.png'
import examIcon from '@/assets/icons/课程.png'
import timetableIcon from '@/assets/icons/班级管理.png'
import businessIcon from '@/assets/icons/发布.png'

// 教务运营页：一个页面承载多个业务 tab，通用表格配置和表单提交在这里集中调度。
type Row = Record<string, unknown> & { id: number }
type FormType = OperationsTab | 'card-adjust'
type StatusKind = 'selection' | 'feedback' | 'card' | 'message' | 'evaluation' | 'exam'

interface TableColumn {
  key: string
  label: string
  strong?: boolean
  subKey?: string
  status?: StatusKind
}

interface TabConfig {
  label: string
  keyword?: string
  courseFilter?: boolean
  studentFilter?: boolean
  semesterFilter?: boolean
  statusOptions?: Array<{ value: number | string; label: string }>
  createLabel?: string
  editable?: boolean
  deletable?: boolean
  columns: TableColumn[]
}

const FieldInput = defineComponent({
  props: {
    modelValue: { type: [String, Number, null], default: '' },
    label: { type: String, required: true },
    type: { type: String, default: 'text' },
    step: { type: String, default: undefined },
    placeholder: { type: String, default: '' },
    full: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    return () =>
      h('div', { class: ['field', props.full ? 'field--full' : ''] }, [
        h('label', props.label),
        h('input', {
          class: 'admin-input',
          value: props.modelValue,
          type: props.type,
          step: props.step,
          placeholder: props.placeholder,
          required: props.required,
          onInput: (event: Event) =>
            emit('update:modelValue', (event.target as HTMLInputElement).value),
        }),
      ])
  },
})

/** 从选项对象中提取业务 id，兼容不同接口返回字段。 */
function optionId(option: OptionItem) {
  return Number(
    option.id ?? option.courseId ?? option.classId ?? option.userId ?? option.value ?? 0,
  )
}

function optionUserId(option: OptionItem) {
  return Number(option.userId ?? option.id ?? option.value ?? 0)
}

function optionValue(option: OptionItem) {
  return String(option.value ?? option.semester ?? option.id ?? option.label)
}

function optionKey(option: OptionItem) {
  return `${option.id ?? option.userId ?? option.value ?? option.label}-${option.label}`
}

const SelectField = defineComponent({
  props: {
    modelValue: { type: [String, Number, null], default: '' },
    label: { type: String, required: true },
    options: { type: Array as () => OptionItem[], default: () => [] },
    valueMode: { type: String as () => 'id' | 'user' | 'value', default: 'id' },
    required: { type: Boolean, default: false },
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const getValue = (option: OptionItem) => {
      if (props.valueMode === 'user') return optionUserId(option)
      if (props.valueMode === 'value') return optionValue(option)
      return optionId(option)
    }

    return () =>
      h('div', { class: 'field' }, [
        h('label', props.label),
        h(
          'select',
          {
            class: 'admin-select',
            value: props.modelValue ?? '',
            required: props.required,
            onChange: (event: Event) =>
              emit('update:modelValue', (event.target as HTMLSelectElement).value),
          },
          [
            h('option', { value: '' }, `请选择${props.label}`),
            ...props.options.map((option) =>
              h('option', { key: optionKey(option), value: getValue(option) }, option.label),
            ),
          ],
        ),
      ])
  },
})
const store = useAdminOperationsStore()
const uiStore = useUiStore()
const {
  activeTab,
  isLoading,
  error,
  page,
  size,
  total,
  currentRows,
  feedbackStats,
  cardStats,
  options,
  messagePreview,
} = storeToRefs(store)

const filters = reactive({
  keyword: '',
  courseId: undefined as number | undefined,
  studentId: undefined as number | undefined,
  semester: '',
  status: '',
})

const modalOpen = ref(false)
const detailOpen = ref(false)
const selectedRow = ref<Row | null>(null)
const formType = ref<FormType>('timetables')
const orderStatusOptions = computed(() => {
  const current = Number(selectedRow.value?.status ?? 0)
  const map: Record<number, Array<[number, string]>> = {
    0: [[0, '待接单'], [4, '取消订单']],
    1: [[1, '待支付'], [4, '取消订单']],
    2: [[2, '进行中'], [3, '确认完成'], [4, '取消订单']],
    3: [[3, '已完成']],
    4: [[4, '已取消']],
  }
  return (map[current] ?? []).map(([value, label]) => ({ value, label }))
})

const evaluationStudentIds = ref<string[]>([])
const evaluationClassIds = ref<string[]>([])
const selectionUserIds = ref<string[]>([])
const selectionClassIds = ref<string[]>([])
const timetableClassIds = ref<string[]>([])
const examClassIds = ref<string[]>([])
const messageUserIds = ref('')
const messageBroadcast = ref<'single' | 'broadcast'>('single')

const batchConfigRef = ref<InstanceType<typeof BatchConfigModal> | null>(null)
const batchConfigVisible = ref(false)
const batchMode = ref<'timetable' | 'exam'>('timetable')
const batchSelectedIds = ref<string[]>([])
const batchConfigRows = ref<TimetableBatchRow[] | ExamBatchRow[]>([])

const batchProgressOpen = ref(false)
const batchProgressDone = ref(0)
const batchProgressTotal = ref(0)
const batchProgressPercent = ref(0)
const batchFailures = ref<Array<{ className: string; reason: string }>>([])
const batchSuccesses = ref<Array<{ className: string }>>([])

const batchDefaultConfig = computed<TimetableDefaultConfig | ExamDefaultConfig>(() => {
  if (batchMode.value === 'timetable') {
    return {
      weekStart: timetableForm.weekStart,
      weekEnd: timetableForm.weekEnd,
      weekday: timetableForm.weekday,
      section: timetableForm.section,
      location: timetableForm.location || '',
    }
  }
  return {
    examDate: examForm.examDate,
    examTime: examForm.examTime,
    location: examForm.location,
  }
})

watch(modalOpen, (open) => {
  if (!open) {
    batchConfigVisible.value = false
  }
})

const batchCourseName = computed(() => {
  const courseId = batchMode.value === 'timetable' ? timetableForm.courseId : examForm.courseId
  if (!courseId) return ''
  return courseOptions.value.find((o) => Number(o.id ?? o.courseId) === courseId)?.label ?? ''
})

const batchSemester = computed(() => {
  if (batchMode.value === 'timetable') return timetableForm.semester
  return ''
})

/** 打开批量配置弹窗，并复制当前选中的班级范围。 */
function showBatchConfig(mode: 'timetable' | 'exam') {
  batchMode.value = mode
  batchSelectedIds.value =
    mode === 'timetable' ? [...timetableClassIds.value] : [...examClassIds.value]
  batchConfigVisible.value = true
}

function cancelBatchConfig() {
  batchConfigVisible.value = false
}

function handleBatchConfirm(rows: TimetableBatchRow[] | ExamBatchRow[]) {
  batchConfigRows.value = rows
  batchConfigVisible.value = false
  executeBatchSubmit()
}

/** 执行批量课表或考试创建，并记录每条结果用于进度弹窗展示。 */
async function executeBatchSubmit() {
  const rows = batchConfigRows.value
  if (rows.length === 0) return

  batchProgressOpen.value = true
  batchProgressTotal.value = rows.length
  batchProgressDone.value = 0
  batchProgressPercent.value = 0
  batchFailures.value = []
  batchSuccesses.value = []

  for (const row of rows) {
    try {
      if (batchMode.value === 'timetable') {
        const r = row as TimetableBatchRow
        await store.saveTimetable(
          {
            ...timetableForm,
            classId: r.classId,
            classIds: [r.classId],
            weekStart: r.weekStart,
            weekEnd: r.weekEnd,
            weekday: r.weekday,
            section: r.section,
            location: r.location,
          },
          undefined,
        )
      } else {
        const r = row as ExamBatchRow
        const courseName =
          courseOptions.value.find((o) => Number(o.id ?? o.courseId) === examForm.courseId)
            ?.label ?? ''
        await store.saveExam(
          {
            ...examForm,
            courseName,
            classId: r.classId,
            classIds: [r.classId],
            examDate: r.examDate,
            examTime: r.examTime,
            location: r.location,
          },
          undefined,
        )
      }
      batchSuccesses.value.push({ className: row.className })
    } catch (err) {
      batchFailures.value.push({
        className: row.className,
        reason: err instanceof Error ? err.message : '未知错误',
      })
    }
    batchProgressDone.value++
    batchProgressPercent.value = Math.round(
      (batchProgressDone.value / batchProgressTotal.value) * 100,
    )
  }

  store.fetchOptions()
  await loadActive(1)
}

function closeBatchProgress(closeFn: () => void) {
  batchProgressOpen.value = false
  batchConfigVisible.value = false
  modalOpen.value = false
  closeFn()
}

const timetableForm = reactive<TimetablePayload>({
  courseId: 0,
  weekStart: 1,
  weekEnd: 16,
  weekday: 1,
  section: '1-2',
  location: '',
  semester: '',
})

const examForm = reactive<ExamPayload>({
  courseId: 0,
  examDate: '',
  examTime: '',
  location: '',
  classId: null,
})

const selectionForm = reactive({
  courseId: 0,
  semester: '',
})

const scoreForm = reactive<ScorePayload>({
  userId: 0,
  courseId: 0,
  semester: '',
  score: null,
  gpa: null,
  credit: null,
  usualScore: null,
  midScore: null,
  finalScore: null,
  usualWeight: null,
  midWeight: null,
  finalWeight: null,
  classRank: null,
  teacherComment: '',
})

const evaluationForm = reactive({
  courseId: 0,
  semester: '',
})

const feedbackForm = reactive({
  handleDepartment: '',
  handleUserId: undefined as number | undefined,
  handleContent: '',
  status: 2,
})

const cardForm = reactive<CardPayload>({
  userId: 0,
  cardNo: '',
  balance: 0,
  status: 1,
})

const cardAdjustForm = reactive({
  amount: 0,
  type: 1,
  location: '管理员调整',
  orderNo: '',
})

const courseOptions = computed(() => options.value.courses)
const classOptions = computed(() => options.value.classes)
const studentOptions = computed(() => options.value.students)
const teacherOptions = computed(() => options.value.teachers)
const scoreStudentOptions = computed(() =>
  options.value.scoreStudents.length ? options.value.scoreStudents : options.value.students,
)
const semesterOptions = computed(() => options.value.semesters)

const messageForm = reactive<MessagePayload>({
  userIdentifier: '',
  type: 1,
  title: '',
  content: '',
  relatedId: null,
})

const tabs = [
  { key: 'timetables' as const, label: '课表管理', icon: timetableIcon },
  { key: 'selections' as const, label: '选课管理', icon: selectionIcon },
  { key: 'exams' as const, label: '考试安排', icon: examIcon },
  { key: 'scores' as const, label: '成绩管理', icon: scoreIcon },
  { key: 'evaluations' as const, label: '评教管理', icon: feedbackIcon },
  { key: 'feedbacks' as const, label: '反馈处理', icon: feedbackIcon },
  { key: 'cards' as const, label: '校园卡', icon: cardIcon },
  { key: 'messages' as const, label: '系统消息', icon: messageIcon },
  { key: 'businesses' as const, label: '生活内容', icon: businessIcon },
  { key: 'orders' as const, label: '服务订单', icon: businessIcon },
  { key: 'comments' as const, label: '评论治理', icon: feedbackIcon },
]

const configs: Record<OperationsTab, TabConfig> = {
  timetables: {
    label: '课表',
    keyword: '搜索课程名',
    courseFilter: true,
    semesterFilter: true,
    createLabel: '新增课表',
    editable: true,
    deletable: true,
    columns: [
      { key: 'courseName', label: '课程', strong: true },
      { key: 'semester', label: '学期' },
      { key: 'weekday', label: '星期', subKey: 'section' },
      { key: 'location', label: '地点' },
    ],
  },
  selections: {
    label: '选课',
    keyword: '搜索课程、学生、班级',
    courseFilter: true,
    studentFilter: true,
    semesterFilter: true,
    statusOptions: [
      { value: 1, label: '已选' },
      { value: 0, label: '已退' },
    ],
    createLabel: '新增选课',
    columns: [
      { key: 'courseName', label: '课程', strong: true, subKey: 'courseId' },
      { key: 'studentName', label: '学生', subKey: 'studentId' },
      { key: 'status', label: '状态', status: 'selection' },
      { key: 'createTime', label: '选课时间' },
    ],
  },
  exams: {
    label: '考试',
    keyword: '搜索课程名',
    courseFilter: true,
    statusOptions: [
      { value: 'upcoming', label: '未开始' },
      { value: 'ended', label: '已结束' },
    ],
    createLabel: '新增考试',
    editable: true,
    deletable: true,
    columns: [
      { key: 'courseName', label: '课程', strong: true },
      { key: 'examDate', label: '日期', subKey: 'examTime' },
      { key: 'location', label: '地点' },
      { key: 'studentCount', label: '人数' },
      { key: 'status', label: '状态', status: 'exam' },
    ],
  },
  scores: {
    label: '成绩',
    keyword: '搜索学生姓名、学号',
    courseFilter: true,
    studentFilter: true,
    semesterFilter: true,
    createLabel: '录入成绩',
    editable: true,
    deletable: true,
    columns: [
      { key: 'userName', label: '学生', strong: true, subKey: 'studentId' },
      { key: 'courseName', label: '课程', subKey: 'semester' },
      { key: 'score', label: '总评' },
      { key: 'gpa', label: 'GPA' },
      { key: 'classRank', label: '排名' },
    ],
  },
  evaluations: {
    label: '评教',
    courseFilter: true,
    semesterFilter: true,
    statusOptions: [
      { value: 0, label: '未评教' },
      { value: 1, label: '已评教' },
    ],
    createLabel: '生成评教任务',
    editable: false,
    columns: [
      { key: 'courseName', label: '课程', strong: true, subKey: 'semester' },
      { key: 'userName', label: '学生', subKey: 'studentId' },
      { key: 'teacherName', label: '老师' },
      { key: 'score', label: '评分' },
      { key: 'status', label: '状态', status: 'evaluation' },
    ],
  },
  feedbacks: {
    label: '反馈',
    keyword: '搜索反馈内容',
    statusOptions: [
      { value: 0, label: '待处理' },
      { value: 1, label: '处理中' },
      { value: 2, label: '已解决' },
      { value: 3, label: '关闭' },
    ],
    editable: true,
    deletable: true,
    columns: [
      { key: 'title', label: '标题', strong: true, subKey: 'content' },
      { key: 'userName', label: '提交人' },
      { key: 'handleDepartment', label: '处理部门' },
      { key: 'status', label: '状态', status: 'feedback' },
      { key: 'createTime', label: '提交时间' },
    ],
  },
  cards: {
    label: '校园卡',
    keyword: '搜索姓名、学号、卡号',
    statusOptions: [
      { value: 1, label: '正常' },
      { value: 2, label: '挂失' },
    ],
    createLabel: '开通校园卡',
    columns: [
      { key: 'cardNo', label: '卡号', strong: true },
      { key: 'userName', label: '用户', subKey: 'studentId' },
      { key: 'balance', label: '余额' },
      { key: 'status', label: '状态', status: 'card' },
      { key: 'createTime', label: '开通时间' },
    ],
  },
  messages: {
    label: '消息',
    keyword: '搜索标题、内容',
    statusOptions: [
      { value: 1, label: '系统' },
      { value: 2, label: '订单' },
      { value: 3, label: '互动' },
    ],
    createLabel: '发送消息',
    deletable: true,
    columns: [
      { key: 'title', label: '标题', strong: true, subKey: 'content' },
      { key: 'userName', label: '接收人' },
      { key: 'type', label: '类型', status: 'message' },
      { key: 'isRead', label: '阅读' },
      { key: 'createTime', label: '发送时间' },
    ],
  },
  businesses: {
    label: '生活内容',
    statusOptions: [
      { value: 1, label: '正常/上架' },
      { value: 0, label: '下架/删除' },
    ],
    editable: true,
    deletable: true,
    columns: [
      { key: 'title', label: '标题', strong: true, subKey: 'content' },
      { key: 'moduleType', label: '模块' },
      { key: 'userName', label: '发布人' },
      { key: 'status', label: '状态' },
      { key: 'createTime', label: '发布时间' },
    ],
  },
  orders: {
    label: '服务订单',
    statusOptions: [
      { value: 0, label: '待接单' },
      { value: 1, label: '待支付' },
      { value: 2, label: '进行中' },
      { value: 3, label: '完成' },
      { value: 4, label: '取消' },
    ],
    editable: true,
    columns: [
      { key: 'title', label: '订单', strong: true },
      { key: 'businessType', label: '业务类型' },
      { key: 'userName', label: '用户' },
      { key: 'amount', label: '金额' },
      { key: 'status', label: '状态' },
      { key: 'payStatus', label: '支付状态' },
    ],
  },
  comments: {
    label: '评论',
    statusOptions: [
      { value: 1, label: '正常' },
      { value: 0, label: '删除' },
    ],
    deletable: true,
    columns: [
      { key: 'content', label: '内容', strong: true },
      { key: 'targetType', label: '对象类型' },
      { key: 'userName', label: '评论人' },
      { key: 'status', label: '状态' },
      { key: 'createTime', label: '评论时间' },
    ],
  },
}

// 当前 tab 的配置决定筛选项、表格列、弹窗和操作按钮。
const activeConfig = computed(() => configs[activeTab.value])
const rows = computed<Row[]>(() => currentRows.value as Row[])

const metricCards = computed(() => [
  {
    title: activeConfig.value.label,
    value: formatCompactNumber(total.value),
    hint: '当前查询结果',
    tone: 'blue' as const,
    icon: tabs.find((item) => item.key === activeTab.value)?.icon ?? courseIcon,
  },
  {
    title: '反馈待处理',
    value: formatCompactNumber(feedbackStats.value.pending),
    hint: '来自反馈统计接口',
    tone: 'orange' as const,
    icon: feedbackIcon,
  },
  {
    title: '校园卡正常',
    value: formatCompactNumber(cardStats.value.activeCards),
    hint: '来自校园卡统计接口',
    tone: 'green' as const,
    icon: cardIcon,
  },
  {
    title: '月流水',
    value: formatCompactNumber(cardStats.value.monthlyTransactions),
    hint: `金额 ${cardStats.value.monthlyAmount}`,
    tone: 'purple' as const,
    icon: scoreIcon,
  },
])

const modalTitle = computed(() => {
  if (formType.value === 'card-adjust') {
    return '调整校园卡余额'
  }

  return `${selectedRow.value ? '编辑' : '新增'}${configs[formType.value as OperationsTab].label}`
})

const detailItems = computed(() => {
  if (!selectedRow.value) {
    return []
  }

  return Object.entries(selectedRow.value).map(([label, value]) => ({
    label,
    value: formatValue(value),
    full: ['content', 'teacherComment', 'handleContent', 'students'].includes(label),
  }))
})

function valueOf(row: Row, key: string) {
  return row[key]
}

function formatValue(value: unknown) {
  if (value === undefined || value === null || value === '') {
    return '--'
  }

  if (Array.isArray(value)) {
    return value.map((item) => JSON.stringify(item)).join('\n')
  }

  return String(value)
}

function formatCell(row: Row, key: string) {
  const value = valueOf(row, key)

  if (key.toLowerCase().includes('time') || key === 'createTime' || key === 'updateTime') {
    return formatDateTime(String(value ?? ''))
  }

  if (key === 'balance') {
    return `¥${Number(value ?? 0).toFixed(2)}`
  }

  if (key === 'isRead') {
    return value ? '已读' : '未读'
  }

  return formatValue(value)
}

function statusLabel(kind: StatusKind, value: unknown) {
  const numericValue = Number(value)

  if (kind === 'selection') return selectionStatusLabelMap[numericValue] ?? '未知'
  if (kind === 'feedback') return feedbackStatusLabelMap[numericValue] ?? '未知'
  if (kind === 'card') return cardStatusLabelMap[numericValue] ?? '未知'
  if (kind === 'message') return messageTypeLabelMap[numericValue] ?? '未知'
  if (kind === 'evaluation') return numericValue === 1 ? '已评教' : '未评教'
  if (kind === 'exam') return value === 'ended' ? '已结束' : '未开始'
  return String(value ?? '--')
}

function statusTone(
  kind: StatusKind,
  value: unknown,
): 'default' | 'success' | 'warning' | 'danger' | 'info' {
  if (kind === 'feedback') {
    return Number(value) === 2 ? 'success' : Number(value) === 3 ? 'danger' : 'warning'
  }

  if (kind === 'card') return Number(value) === 1 ? 'success' : 'danger'
  if (kind === 'selection' || kind === 'evaluation')
    return Number(value) === 1 ? 'success' : 'warning'
  if (kind === 'exam') return value === 'ended' ? 'default' : 'info'
  return 'info'
}

/** 将当前筛选表单转换为各业务接口可接受的查询参数。 */
function filterPayload() {
  return {
    keyword: filters.keyword || undefined,
    courseId: filters.courseId || undefined,
    studentId: filters.studentId || undefined,
    semester: filters.semester || undefined,
    status: filters.status === '' ? undefined : filters.status,
  }
}

/** 根据当前 tab 分发到对应 Store 查询方法。 */
async function loadActive(nextPage = 1) {
  try {
    const payload = { page: nextPage, pageSize: size.value, ...filterPayload() }

    if (activeTab.value === 'timetables') await store.fetchTimetables(payload)
    if (activeTab.value === 'selections')
      await store.fetchSelections({
        ...payload,
        status: payload.status === undefined ? undefined : Number(payload.status),
      })
    if (activeTab.value === 'exams')
      await store.fetchExams({
        ...payload,
        status: payload.status === undefined ? undefined : String(payload.status),
      })
    if (activeTab.value === 'scores') await store.fetchScores(payload)
    if (activeTab.value === 'evaluations')
      await store.fetchEvaluations({
        ...payload,
        status: payload.status === undefined ? undefined : Number(payload.status),
      })
    if (activeTab.value === 'feedbacks')
      await store.fetchFeedbacks({
        ...payload,
        status: payload.status === undefined ? undefined : Number(payload.status),
      })
    if (activeTab.value === 'cards')
      await store.fetchCards({
        ...payload,
        status: payload.status === undefined ? undefined : Number(payload.status),
      })
    if (activeTab.value === 'messages') {
      await store.fetchMessages({
        page: payload.page,
        pageSize: payload.pageSize,
        keyword: payload.keyword,
        type: payload.status === undefined ? undefined : Number(payload.status),
      })
    }
    if (activeTab.value === 'businesses') {
      await store.fetchBusinesses({
        page: payload.page,
        pageSize: payload.pageSize,
        status: payload.status === undefined ? undefined : Number(payload.status),
      })
    }
    if (activeTab.value === 'orders') {
      await store.fetchBusinessOrders({
        page: payload.page,
        pageSize: payload.pageSize,
        status: payload.status === undefined ? undefined : Number(payload.status),
      })
    }
    if (activeTab.value === 'comments') {
      await store.fetchBusinessComments({
        page: payload.page,
        pageSize: payload.pageSize,
        status: payload.status === undefined ? undefined : Number(payload.status),
      })
    }
  } catch (loadError) {
    uiStore.push(
      loadError instanceof Error ? loadError.message : `${activeConfig.value.label}加载失败`,
      'error',
    )
  }
}

function resetFilters() {
  Object.assign(filters, {
    keyword: '',
    courseId: undefined,
    studentId: undefined,
    semester: '',
    status: '',
  })
  loadActive(1)
}

function switchTab(tab: OperationsTab) {
  activeTab.value = tab
  resetFilters()
}

function parseIds(value: string) {
  return value
    .split(',')
    .map((item) => Number(item.trim()))
    .filter((item) => Number.isFinite(item) && item > 0)
}

function parseSelectedIds(value: string[]) {
  return value.map((item) => Number(item)).filter((item) => Number.isFinite(item) && item > 0)
}

/** 打开新增弹窗，并按当前 tab 初始化对应表单。 */
function openCreateModal() {
  selectedRow.value = null
  formType.value = activeTab.value
  batchConfigVisible.value = false
  selectionUserIds.value = []
  selectionClassIds.value = []
  timetableClassIds.value = []
  examClassIds.value = []
  evaluationClassIds.value = []
  evaluationStudentIds.value = []
  evaluationForm.courseId = 0
  evaluationForm.semester = ''
  modalOpen.value = true
}

function openEditModal(row: Row) {
  selectedRow.value = row
  formType.value = activeTab.value
  batchConfigVisible.value = false

  if (activeTab.value === 'timetables') Object.assign(timetableForm, row)
  if (activeTab.value === 'timetables') {
    timetableClassIds.value = row.classId ? [String(row.classId)] : []
  }
  if (activeTab.value === 'exams') {
    Object.assign(examForm, row)
    examClassIds.value = Array.isArray(row.classIds) ? row.classIds.map(String) : []
  }
  if (activeTab.value === 'scores') Object.assign(scoreForm, row)
  if (activeTab.value === 'feedbacks') {
    Object.assign(feedbackForm, {
      handleDepartment: row.handleDepartment ?? '',
      handleUserId: row.handleUserId,
      handleContent: row.handleContent ?? '',
      status: row.status ?? 2,
    })
  }
  if (activeTab.value === 'businesses') {
    Object.assign(feedbackForm, {
      handleDepartment: String(row.moduleType ?? ''),
      handleContent: '',
      status: Number(row.status ?? 1),
    })
  }
  if (activeTab.value === 'orders') {
    Object.assign(feedbackForm, {
      handleDepartment: '',
      handleContent: String(row.payStatus ?? ''),
      status: Number(row.status ?? 0),
    })
  }

  modalOpen.value = true
}

function openFeedbackReply(row: Row) {
  openEditModal(row)
  formType.value = 'feedbacks'
}

function openCardAdjust(row: Row) {
  selectedRow.value = row
  formType.value = 'card-adjust'
  Object.assign(cardAdjustForm, {
    amount: 0,
    type: 1,
    location: '管理员调整',
    orderNo: '',
  })
  modalOpen.value = true
}

async function openDetailModal(row: Row) {
  selectedRow.value = row
  detailOpen.value = true

  if (activeTab.value === 'exams') {
    try {
      selectedRow.value = (await store.fetchExamDetail(row.id)) as unknown as Row
    } catch (loadError) {
      uiStore.push(loadError instanceof Error ? loadError.message : '考试详情加载失败', 'error')
    }
  }
}

/** 根据当前 tab 分发新增、编辑、回复、调账等提交动作。 */
async function submitModal() {
  try {
    if (formType.value === 'timetables') {
      await store.saveTimetable(
        { ...timetableForm, classIds: parseSelectedIds(timetableClassIds.value) },
        selectedRow.value?.id,
      )
    }
    if (formType.value === 'selections') {
      const userIds = parseSelectedIds(selectionUserIds.value)
      const classIds = parseSelectedIds(selectionClassIds.value)
      await store.saveSelection({
        courseId: selectionForm.courseId,
        userId: userIds.length === 1 && classIds.length === 0 ? userIds[0] : undefined,
        userIds: userIds.length > 0 ? userIds : undefined,
        classIds: classIds.length > 0 ? classIds : undefined,
        semester: selectionForm.semester || undefined,
      })
    }
    if (formType.value === 'exams') {
      const courseName =
        courseOptions.value.find((o) => Number(o.id ?? o.courseId) === examForm.courseId)?.label ??
        ''
      await store.saveExam(
        {
          ...examForm,
          courseName,
          classId: examForm.classId || null,
          classIds: parseSelectedIds(examClassIds.value),
        },
        selectedRow.value?.id,
      )
    }
    if (formType.value === 'scores') await store.saveScore({ ...scoreForm }, selectedRow.value?.id)
    if (formType.value === 'evaluations') {
      await store.saveEvaluationTask({
        courseId: evaluationForm.courseId,
        semester: evaluationForm.semester,
        classIds: parseSelectedIds(evaluationClassIds.value),
        studentIds: parseSelectedIds(evaluationStudentIds.value),
      })
    }
    if (formType.value === 'feedbacks' && selectedRow.value) {
      if (feedbackForm.handleDepartment || feedbackForm.handleUserId) {
        await store.assignFeedback(selectedRow.value.id, {
          handleDepartment: feedbackForm.handleDepartment || undefined,
          handleUserId: feedbackForm.handleUserId || undefined,
        })
      }
      if (feedbackForm.handleContent) {
        await store.replyFeedback(selectedRow.value.id, {
          handleContent: feedbackForm.handleContent,
          status: feedbackForm.status,
        })
      } else {
        await store.updateFeedbackStatus(selectedRow.value.id, feedbackForm.status)
      }
    }
    if (formType.value === 'cards') await store.createCard({ ...cardForm })
    if (formType.value === 'messages') {
      const payload: MessagePayload = {
        ...messageForm,
        userIds:
          messageBroadcast.value === 'broadcast' ? parseIds(messageUserIds.value) : undefined,
      }
      const result = await store.sendMessage(payload, messageBroadcast.value === 'broadcast')
      if (messageBroadcast.value === 'single' && 'receiverName' in result) {
        uiStore.push(
          `消息已发送给 ${result.receiverName} (${result.receiverStudentId || '无学号'})`,
          'success',
        )
      }
    }
    if (formType.value === 'businesses' && selectedRow.value) {
      await store.updateBusinessStatus(
        String(selectedRow.value.moduleType),
        selectedRow.value.id,
        feedbackForm.status,
      )
    }
    if (formType.value === 'orders' && selectedRow.value) {
      await store.updateBusinessOrderStatus(selectedRow.value.id, {
        status: feedbackForm.status,
      })
    }
    if (formType.value === 'card-adjust' && selectedRow.value) {
      await store.adjustCard(selectedRow.value.id, { ...cardAdjustForm })
    }

    uiStore.push('操作已完成', 'success')
    modalOpen.value = false
  } catch (submitError) {
    uiStore.push(submitError instanceof Error ? submitError.message : '操作失败', 'error')
  }
}

async function handleCancelSelection(row: Row) {
  const ok = await uiStore.confirm({
    title: '确认撤销选课？',
    message: `将撤销选课记录 ${row.id}，状态会更新为已退`,
    confirmText: '撤销选课',
    tone: 'danger',
    icon: selectionIcon,
  })

  if (!ok) return

  try {
    const result = await store.cancelSelection(row.id)
    uiStore.push(result.message, 'success')
  } catch (actionError) {
    uiStore.push(actionError instanceof Error ? actionError.message : '撤销选课失败', 'error')
  }
}

async function handleDelete(row: Row) {
  const ok = await uiStore.confirm({
    title: `确认删除${activeConfig.value.label}？`,
    message: `将删除记录 ${row.id}，请确认该操作符合管理员权限边界`,
    confirmText: '确认删除',
    tone: 'danger',
    icon: tabs.find((item) => item.key === activeTab.value)?.icon,
  })

  if (!ok) return

  try {
    let result
    if (activeTab.value === 'timetables') result = await store.deleteTimetable(row.id)
    if (activeTab.value === 'exams') result = await store.deleteExam(row.id)
    if (activeTab.value === 'scores') result = await store.deleteScore(row.id)
    if (activeTab.value === 'feedbacks') result = await store.deleteFeedback(row.id)
    if (activeTab.value === 'messages') result = await store.deleteMessage(row.id)
    if (activeTab.value === 'businesses')
      result = await store.deleteBusiness(String(row.moduleType), row.id)
    if (activeTab.value === 'comments') result = await store.deleteBusinessComment(row.id)
    uiStore.push(result?.message ?? '删除成功', 'success')
  } catch (actionError) {
    uiStore.push(actionError instanceof Error ? actionError.message : '删除失败', 'error')
  }
}

async function handlePublishScores() {
  try {
    const result = await store.publishScores()
    uiStore.push(result.message, 'success')
  } catch (actionError) {
    uiStore.push(actionError instanceof Error ? actionError.message : '成绩发布失败', 'error')
  }
}

async function handleRecalculateScores() {
  try {
    const result = await store.recalculateScores({
      semester: filters.semester || undefined,
      courseId: filters.courseId || undefined,
    })
    uiStore.push(result.message, 'success')
    await loadActive(page.value)
  } catch (actionError) {
    uiStore.push(actionError instanceof Error ? actionError.message : '成绩重算失败', 'error')
  }
}

async function handlePreviewMessageTargets() {
  try {
    const result = await store.previewMessageTargets({
      role: messageForm.role,
      classId: messageForm.classId,
      userIds: parseIds(messageUserIds.value),
    })
    uiStore.push(`预计接收 ${result.total} 人`, 'success')
  } catch (actionError) {
    uiStore.push(actionError instanceof Error ? actionError.message : '接收人预览失败', 'error')
  }
}

onMounted(() => {
  store.fetchOptions().catch(() => {
    uiStore.push('候选数据加载失败，仍可继续使用页面', 'info')
  })
  loadActive(1)
})
</script>

<style scoped lang="scss">
.order-status-tip {
  grid-column: 1 / -1;
  margin: 0;
  padding: 12px 14px;
  border-radius: var(--radius-md);
  background: var(--color-surface-container);
  color: var(--color-on-surface-variant);
  font-size: 12px;
  line-height: 1.7;
}
.operations-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding: 14px;
}

.operations-tab {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border: 1px solid var(--color-outline-variant);
  border-radius: var(--radius-md);
  padding: 10px 14px;
  color: var(--color-primary);
  background: var(--color-surface-container-lowest);
  transition:
    background var(--transition-base),
    border-color var(--transition-base),
    transform var(--transition-base);

  .admin-icon {
    width: 24px;
    height: 24px;
  }

  &:hover {
    transform: translateY(-1px);
  }

  &.is-active {
    color: #fff;
    border-color: var(--color-primary);
    background: var(--color-primary);

    .admin-icon {
      background: rgba(255, 255, 255, 0.16);
    }
  }
}

.batch-trigger-row {
  display: flex;
  align-items: center;
}

.batch-progress-body {
  display: grid;
  gap: 20px;
}

.batch-progress-bar-wrap {
  display: flex;
  align-items: center;
  gap: 16px;
}

.batch-progress-bar {
  flex: 1;
  height: 12px;
  background: var(--color-surface-container);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.batch-progress-fill {
  height: 100%;
  background: var(--color-primary);
  border-radius: var(--radius-full);
  transition: width 0.3s ease;
}

.batch-progress-text {
  font: var(--font-body-md);
  color: var(--color-on-surface-variant);
  white-space: nowrap;
}

.batch-results {
  display: grid;
  gap: 16px;
}

.batch-results-failures,
.batch-results-successes {
  h4 {
    margin: 0 0 8px;
    font: var(--font-h3);
  }

  ul {
    margin: 0;
    padding-left: 20px;
    display: grid;
    gap: 4px;
  }

  li {
    font-size: 0.9rem;
  }
}

.batch-results-failures {
  color: var(--color-error);
}

.batch-results-successes {
  color: var(--color-success);
}

.toolbar-search {
  flex: 1 1 280px;
}

.compact-input {
  width: min(180px, 100%);
}

.multi-select {
  min-height: 118px;
}

.preview-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  color: var(--color-on-surface-variant);
}
</style>
