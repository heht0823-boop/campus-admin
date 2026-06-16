<script setup lang="ts">
import DOMPurify from 'dompurify'

// 详情弹窗中的键值栅格；允许少量可信 HTML，但渲染前必须净化。
defineProps<{
  items: Array<{
    label: string
    value: string | number
    full?: boolean
    html?: boolean
  }>
}>()

/** 净化后端返回或富文本字段，防止详情页插入不安全 HTML。 */
function sanitizeHtml(value: string | number | undefined): string {
  if (!value) return '--'
  return DOMPurify.sanitize(String(value))
}
</script>

<template>
  <div class="detail-grid">
    <div
      v-for="item in items"
      :key="item.label"
      class="detail-grid__item"
      :class="{ 'detail-grid__item--full': item.full }"
    >
      <span>{{ item.label }}</span>
      <strong v-if="item.html" v-html="sanitizeHtml(item.value)"></strong>
      <strong v-else>{{ item.value || '--' }}</strong>
    </div>
  </div>
</template>

<style scoped lang="scss">
.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.detail-grid__item {
  display: grid;
  gap: 6px;

  span {
    color: var(--color-on-surface-variant);
  }

  strong {
    white-space: pre-wrap;
    line-height: 1.6;
  }
}

.detail-grid__item--full {
  grid-column: 1 / -1;
}

@media (max-width: 920px) {
  .detail-grid {
    grid-template-columns: 1fr;
  }
}
</style>
