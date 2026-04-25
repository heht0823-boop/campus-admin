<script setup lang="ts">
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
  <div v-if="loading" class="page-loading">
    {{ loadingText ?? '数据加载中...' }}
  </div>
  <div v-else-if="error" class="page-error">
    {{ errorText ?? '数据加载失败。' }}
    <div class="data-state__action">
      <button class="admin-button admin-button--primary" type="button" @click="$emit('retry')">重试</button>
    </div>
  </div>
  <div v-else-if="empty" class="page-empty">
    {{ emptyText ?? '暂无数据。' }}
  </div>
  <slot v-else />
</template>

<style scoped lang="scss">
.data-state__action {
  margin-top: 16px;
}
</style>
