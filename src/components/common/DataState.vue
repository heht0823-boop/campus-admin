<script setup lang="ts">
// 列表/详情区域的加载、错误、空状态统一占位组件。
defineProps<{
  loading?: boolean
  error?: unknown
  empty?: boolean
  loadingText?: string
  errorText?: string
  emptyText?: string
}>()

defineEmits<{
  retry: []
}>()
</script>

<template>
  <div v-if="loading" class="data-state-skeleton" aria-busy="true">
    <div class="data-state-skeleton__header"></div>
    <div v-for="item in 6" :key="item" class="data-state-skeleton__row">
      <span></span>
      <span></span>
      <span></span>
      <span></span>
    </div>
    <p>{{ loadingText ?? '数据加载中...' }}</p>
  </div>
  <div v-else-if="error" class="page-error">
    {{ errorText ?? '数据加载失败' }}
    <div class="data-state__action">
      <button class="admin-button admin-button--primary" type="button" @click="$emit('retry')">
        重试
      </button>
    </div>
  </div>
  <div v-else-if="empty" class="page-empty">
    {{ emptyText ?? '暂无数据' }}
  </div>
  <slot v-else />
</template>

<style scoped lang="scss">
.data-state__action {
  margin-top: 16px;
}

.data-state-skeleton {
  display: grid;
  gap: 12px;
  padding: 24px;
  color: var(--color-on-surface-variant);
}

.data-state-skeleton__header,
.data-state-skeleton__row span {
  position: relative;
  overflow: hidden;
  border-radius: var(--radius-md);
  background: var(--color-surface-container);
}

.data-state-skeleton__header {
  width: 220px;
  height: 22px;
}

.data-state-skeleton__row {
  display: grid;
  grid-template-columns: 1.3fr 1fr 1fr 0.8fr;
  gap: 12px;
}

.data-state-skeleton__row span {
  height: 42px;
}

.data-state-skeleton__header::after,
.data-state-skeleton__row span::after {
  content: '';
  position: absolute;
  inset: 0;
  transform: translateX(-100%);
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.72), transparent);
  animation: skeleton-shimmer 1.25s infinite;
}

.data-state-skeleton p {
  margin: 4px 0 0;
}

@keyframes skeleton-shimmer {
  100% {
    transform: translateX(100%);
  }
}
</style>
