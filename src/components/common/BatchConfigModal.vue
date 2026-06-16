<script setup lang="ts">
import { computed, reactive, watch } from 'vue'
import type { OptionItem } from '@/types/admin'

// 批量课表/考试配置弹窗：先按班级生成可编辑行，再一次性提交给页面。
export interface TimetableBatchRow {
  classId: number
  className: string
  weekStart: number
  weekEnd: number
  weekday: number
  section: string
  location: string
}

export interface ExamBatchRow {
  classId: number
  className: string
  examDate: string
  examTime: string
  location: string
}

export type BatchMode = 'timetable' | 'exam'

export interface TimetableDefaultConfig {
  weekStart: number
  weekEnd: number
  weekday: number
  section: string
  location: string
}

export interface ExamDefaultConfig {
  examDate: string
  examTime: string
  location: string
}

const props = withDefaults(
  defineProps<{
    classOptions: OptionItem[]
    selectedClassIds: string[]
    defaultConfig: TimetableDefaultConfig | ExamDefaultConfig
    mode: BatchMode
    courseName?: string
    semester?: string
  }>(),
  {
    classOptions: () => [],
    selectedClassIds: () => [],
    mode: 'timetable',
    courseName: '',
    semester: '',
  },
)

const emit = defineEmits<{
  (e: 'confirm', rows: TimetableBatchRow[] | ExamBatchRow[]): void
  (e: 'cancel'): void
}>()

interface TableRow {
  classId: number
  className: string
  weekStart: string
  weekEnd: string
  weekday: string
  section: string
  location: string
  examDate: string
  examTime: string
}

const rows = reactive<TableRow[]>([])

const isTimetable = computed(() => props.mode === 'timetable')

/** 根据班级 id 反查展示名称。 */
function resolveClassName(id: string) {
  const option = props.classOptions.find((o) => String(o.id ?? o.classId ?? 0) === id)
  return option?.label ?? `班级 ${id}`
}

/** 使用当前选中班级和默认配置重建表格行。 */
function buildRows() {
  const config = props.defaultConfig as unknown as Record<string, unknown>
  const result: TableRow[] = props.selectedClassIds.map((id) => ({
    classId: Number(id),
    className: resolveClassName(id),
    weekStart: String(config.weekStart ?? 1),
    weekEnd: String(config.weekEnd ?? 16),
    weekday: String(config.weekday ?? 1),
    section: String(config.section ?? '1-2'),
    location: String(config.location ?? ''),
    examDate: String(config.examDate ?? ''),
    examTime: String(config.examTime ?? ''),
  }))
  rows.length = 0
  rows.push(...result)
}

watch(
  () => [props.selectedClassIds, props.classOptions, props.mode] as const,
  () => buildRows(),
  { immediate: true, deep: true },
)

/** 恢复为父组件传入的默认批量配置。 */
function resetToDefault() {
  buildRows()
}

/** 将某一行的时间地点配置复制到其他班级。 */
function copyRowToAll(rowIndex: number) {
  const source = rows[rowIndex]
  if (!source) return
  rows.forEach((row, i) => {
    if (i === rowIndex) return
    row.weekStart = source.weekStart
    row.weekEnd = source.weekEnd
    row.weekday = source.weekday
    row.section = source.section
    row.location = source.location
    row.examDate = source.examDate
    row.examTime = source.examTime
  })
}

/** 输出课表或考试各自需要的批量提交结构。 */
function handleConfirm() {
  if (isTimetable.value) {
    const result: TimetableBatchRow[] = rows.map((row) => ({
      classId: row.classId,
      className: row.className,
      weekStart: Number(row.weekStart) || 1,
      weekEnd: Number(row.weekEnd) || 16,
      weekday: Number(row.weekday) || 1,
      section: row.section,
      location: row.location,
    }))
    emit('confirm', result)
  } else {
    const result: ExamBatchRow[] = rows.map((row) => ({
      classId: row.classId,
      className: row.className,
      examDate: row.examDate,
      examTime: row.examTime,
      location: row.location,
    }))
    emit('confirm', result)
  }
}

defineExpose({ handleConfirm })
</script>

<template>
  <div class="batch-config-body">
    <div v-if="courseName || semester" class="batch-info-bar">
      <span v-if="courseName" class="batch-info-item"><strong>课程：</strong>{{ courseName }}</span>
      <span v-if="semester" class="batch-info-item"><strong>学期：</strong>{{ semester }}</span>
    </div>
    <div class="batch-toolbar">
      <button class="admin-button admin-button--secondary" type="button" @click="resetToDefault">
        重置全部为默认
      </button>
      <span class="batch-hint">修改任一字段后，可用下方按钮将该行配置复制到全部</span>
    </div>

    <div class="batch-table-wrap">
      <table class="batch-table">
        <thead>
          <tr>
            <th>班级名称</th>
            <template v-if="isTimetable">
              <th>开始周</th>
              <th>结束周</th>
              <th>星期</th>
              <th>节次</th>
            </template>
            <template v-else>
              <th>考试日期</th>
              <th>考试时间</th>
            </template>
            <th>{{ isTimetable ? '上课地点' : '考试地点' }}</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, index) in rows" :key="row.classId">
            <td class="batch-class-name">{{ row.className }}</td>
            <template v-if="isTimetable">
              <td>
                <input
                  v-model="row.weekStart"
                  class="admin-input batch-input"
                  type="number"
                  min="1"
                />
              </td>
              <td>
                <input
                  v-model="row.weekEnd"
                  class="admin-input batch-input"
                  type="number"
                  min="1"
                />
              </td>
              <td>
                <input
                  v-model="row.weekday"
                  class="admin-input batch-input"
                  type="number"
                  min="1"
                  max="7"
                />
              </td>
              <td>
                <input
                  v-model="row.section"
                  class="admin-input batch-input"
                  type="text"
                  placeholder="1-2"
                />
              </td>
            </template>
            <template v-else>
              <td>
                <input v-model="row.examDate" class="admin-input batch-input" type="date" />
              </td>
              <td>
                <input
                  v-model="row.examTime"
                  class="admin-input batch-input"
                  type="text"
                  placeholder="09:00-11:00"
                />
              </td>
            </template>
            <td>
              <input
                v-model="row.location"
                class="admin-input batch-input"
                type="text"
                placeholder="地点"
              />
            </td>
            <td>
              <button
                class="admin-button admin-button--secondary batch-copy-btn"
                type="button"
                @click="copyRowToAll(index)"
              >
                复制到全部
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <p v-if="rows.length === 0" class="batch-empty">请先在表单中选择班级，再打开批量配置</p>
  </div>
</template>

<style scoped lang="scss">
.batch-config-body {
  display: grid;
  gap: 16px;
}

.batch-info-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  padding: 12px 16px;
  background: var(--color-surface-container);
  border-radius: var(--radius-md);
  font-size: 0.95rem;
}

.batch-info-item {
  color: var(--color-on-surface-variant);

  strong {
    color: var(--color-on-surface);
    margin-right: 4px;
  }
}

.batch-toolbar {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.batch-hint {
  font-size: 0.85rem;
  color: var(--color-on-surface-variant);
}

.batch-table-wrap {
  overflow: auto;
  border: 1px solid var(--color-outline-variant);
  border-radius: var(--radius-md);
}

.batch-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;

  thead {
    background: var(--color-surface-container);
  }

  th {
    padding: 10px 12px;
    text-align: left;
    font-weight: 600;
    color: var(--color-on-surface-variant);
    border-bottom: 1px solid var(--color-outline-variant);
    white-space: nowrap;
  }

  td {
    padding: 8px 10px;
    border-bottom: 1px solid var(--color-surface-container);
    vertical-align: middle;
  }

  tbody tr:hover {
    background: var(--color-surface-container);
  }
}

.batch-class-name {
  font-weight: 600;
  color: var(--color-on-surface);
  min-width: 120px;
}

.batch-input {
  width: 100%;
  min-width: 80px;
  padding: 6px 10px;
  font-size: 0.875rem;
}

.batch-copy-btn {
  white-space: nowrap;
  font-size: 0.8rem;
  padding: 4px 10px;
}

.batch-empty {
  text-align: center;
  padding: 32px;
  color: var(--color-on-surface-variant);
}
</style>
