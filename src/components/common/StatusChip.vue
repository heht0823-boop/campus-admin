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
  min-height: 28px;
  padding: 0 12px;
  border-radius: var(--radius-full);
  font-size: 12px;
  font-weight: 600;
}

.status-chip--default {
  color: var(--color-primary);
  background: rgba(0, 32, 69, 0.08);
}

.status-chip--success {
  color: #0b7a50;
  background: rgba(18, 158, 108, 0.12);
}

.status-chip--warning {
  color: #b16807;
  background: rgba(255, 179, 36, 0.16);
}

.status-chip--danger {
  color: var(--color-error);
  background: rgba(186, 26, 26, 0.12);
}

.status-chip--info {
  color: #2752bc;
  background: rgba(39, 82, 188, 0.12);
}
</style>
