<script setup lang="ts">
defineProps<{
  items: Array<{
    label: string
    value: string | number
    full?: boolean
  }>
}>()
</script>

<template>
  <div class="detail-grid">
    <div v-for="item in items" :key="item.label" class="detail-grid__item" :class="{ 'detail-grid__item--full': item.full }">
      <span>{{ item.label }}</span>
      <strong>{{ item.value || '--' }}</strong>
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
