<script setup lang="ts">
import { computed } from 'vue'

// 表格和详情中复用的轻量状态标签。
const props = defineProps<{
  label: string
  tone?: 'default' | 'success' | 'warning' | 'danger' | 'info'
}>()

const toneClass = computed(() => `status-chip--${props.tone ?? 'default'}`)
</script>

<template>
  <span class="status-chip" :class="toneClass">{{ label }}</span>
</template>

<style scoped lang="scss">
.status-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 26px;
  padding: 0 10px;
  border-radius: var(--radius-full);
  font-size: 12px;
  font-weight: 550;
  white-space: nowrap;
}

.status-chip::before {
  content: '';
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.8;
}

.status-chip--default {
  color: var(--color-on-surface-variant);
  background: var(--color-surface-container);
}

.status-chip--success {
  color: var(--color-success);
  background: var(--color-success-soft);
}

.status-chip--warning {
  color: var(--color-warning);
  background: var(--color-warning-soft);
}

.status-chip--danger {
  color: var(--color-error);
  background: var(--color-error-container);
}

.status-chip--info {
  color: var(--color-info);
  background: var(--color-info-soft);
}
</style>
