<script setup lang="ts">
import { computed } from 'vue'
import type { OptionItem } from '@/types/admin'
const props = defineProps<{
  modelValue: string[]
  label: string
  options: OptionItem[]
  valueMode?: 'id' | 'user'
}>()
const emit = defineEmits<{
  (e: 'update:modelValue', value: string[]): void
}>()
const allSelected = computed(() => {
  return (
    props.options.length > 0 &&
    props.options.every((opt) => props.modelValue.includes(String(opt.id)))
  )
})
const partialSelected = computed(() => {
  return (
    !allSelected.value &&
    props.modelValue.length > 0 &&
    props.options.some((opt) => props.modelValue.includes(String(opt.id)))
  )
})
function optionId(option: OptionItem) {
  return String(
    option.id ?? option.courseId ?? option.classId ?? option.userId ?? option.value ?? 0,
  )
}
function toggleAll() {
  if (allSelected.value) {
    emit('update:modelValue', [])
  } else {
    emit('update:modelValue', props.options.map(optionId))
  }
}
function toggleOption(option: OptionItem) {
  const id = optionId(option)
  const current = [...props.modelValue]
  const index = current.indexOf(id)
  if (index > -1) {
    current.splice(index, 1)
  } else {
    current.push(id)
  }
  emit('update:modelValue', current)
}
const rows = computed(() => {
  const result = []
  for (let i = 0; i < props.options.length; i += 2) {
    result.push([props.options[i], props.options[i + 1]])
  }
  return result
})
</script>

<template>
  <div class="field field--full">
    <label>{{ label }}</label>
    <div class="multi-select-table">
      <div class="multi-select-table__header">
        <label class="checkbox-label">
          <input
            type="checkbox"
            :checked="allSelected"
            :indeterminate="partialSelected"
            @change="toggleAll"
          />
          <span>全选</span>
        </label>
      </div>
      <table class="multi-select-table__body">
        <tr v-for="(row, rowIndex) in rows" :key="rowIndex">
          <td v-for="(option, colIndex) in row" :key="option?.id ?? colIndex">
            <label v-if="option" class="checkbox-label">
              <input
                type="checkbox"
                :value="optionId(option)"
                :checked="modelValue.includes(optionId(option))"
                @change="toggleOption(option)"
              />
              <span>{{ option.label }}</span>
            </label>
            <span v-else class="empty-cell"></span>
          </td>
        </tr>
      </table>
      <div class="multi-select-table__footer">已选择 {{ modelValue.length }} 项</div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.multi-select-table {
  border: 1px solid var(--color-outline);
  border-radius: var(--radius-md);
  overflow: hidden;
  background: var(--color-surface);

  &__header {
    display: flex;
    align-items: center;
    padding: 12px 16px;
    background: var(--color-surface-container);
    border-bottom: 1px solid var(--color-outline);
  }

  &__body {
    max-height: 300px;
    overflow-y: auto;
    width: 100%;
    border-collapse: collapse;

    tr {
      border-bottom: 1px solid var(--color-outline);

      &:last-child {
        border-bottom: none;
      }
    }

    td {
      padding: 10px 16px;
      width: 50%;
      vertical-align: middle;
    }
  }

  &__footer {
    padding: 10px 16px;
    background: var(--color-surface-container);
    text-align: right;
    font-size: 0.875rem;
    color: var(--color-on-surface-variant);
  }
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;

  input[type='checkbox'] {
    width: 18px;
    height: 18px;
    accent-color: var(--color-primary);
  }

  span {
    font-size: 0.9rem;
    color: var(--color-on-surface);
  }
}

.empty-cell {
  display: block;
  height: 100%;
}
</style>
