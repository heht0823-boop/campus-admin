<script setup lang="ts">
import { computed } from 'vue'

// 通用分页器：负责页码窗口、边界保护和总数摘要。
const props = withDefaults(
  defineProps<{
    page: number
    pageSize: number
    total: number
    totalLabel?: string
  }>(),
  {
    totalLabel: '',
  },
)

defineEmits<{
  change: [page: number]
}>()

const pageCount = computed(() => Math.max(1, Math.ceil(props.total / Math.max(props.pageSize, 1))))
const safePage = computed(() => Math.min(Math.max(props.page, 1), pageCount.value))
const startIndex = computed(() =>
  props.total === 0 ? 0 : (safePage.value - 1) * props.pageSize + 1,
)
const endIndex = computed(() => Math.min(safePage.value * props.pageSize, props.total))
const summary = computed(
  () =>
    props.totalLabel ||
    `共 ${props.total} 条，第 ${startIndex.value}-${endIndex.value} 条 / 共 ${pageCount.value} 页`,
)

// 最多展示 5 个连续页码，当前页尽量居中。
const pageNumbers = computed(() => {
  const totalPages = pageCount.value
  const current = safePage.value
  const start = Math.max(1, Math.min(current - 2, totalPages - 4))
  const end = Math.min(totalPages, start + 4)

  return Array.from({ length: end - start + 1 }, (_, index) => start + index)
})
</script>

<template>
  <footer class="table-footer">
    <span class="table-footer__summary">{{ summary }}</span>
    <div class="table-footer__pager">
      <button
        class="admin-button admin-button--secondary"
        type="button"
        :disabled="safePage <= 1"
        @click="$emit('change', 1)"
      >
        首页
      </button>
      <button
        class="admin-button admin-button--secondary"
        type="button"
        :disabled="safePage <= 1"
        @click="$emit('change', safePage - 1)"
      >
        上一页
      </button>
      <div class="table-footer__pages" aria-label="分页页码">
        <button
          v-for="pageNumber in pageNumbers"
          :key="pageNumber"
          class="admin-button admin-button--secondary table-footer__page"
          :class="{ 'table-footer__page--active': pageNumber === safePage }"
          type="button"
          :disabled="pageNumber === safePage"
          @click="$emit('change', pageNumber)"
        >
          {{ pageNumber }}
        </button>
      </div>
      <span class="table-footer__count">第 {{ safePage }} / {{ pageCount }} 页</span>
      <button
        class="admin-button admin-button--secondary"
        type="button"
        :disabled="safePage >= pageCount"
        @click="$emit('change', safePage + 1)"
      >
        下一页
      </button>
      <button
        class="admin-button admin-button--secondary"
        type="button"
        :disabled="safePage >= pageCount"
        @click="$emit('change', pageCount)"
      >
        末页
      </button>
    </div>
  </footer>
</template>
