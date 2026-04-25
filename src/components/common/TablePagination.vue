<script setup lang="ts">
defineProps<{
  page: number
  pageSize: number
  total: number
  totalLabel: string
}>()

defineEmits<{
  change: [page: number]
}>()
</script>

<template>
  <footer class="table-footer">
    <span>{{ totalLabel }}</span>
    <div class="row-actions">
      <button class="admin-button admin-button--secondary" type="button" :disabled="page <= 1" @click="$emit('change', page - 1)">
        上一页
      </button>
      <span>第 {{ page }} 页</span>
      <button class="admin-button admin-button--secondary" type="button" :disabled="page * pageSize >= total" @click="$emit('change', page + 1)">
        下一页
      </button>
    </div>
  </footer>
</template>
