<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useUiStore } from '@/stores/ui'

// 全局 Toast 容器，消息生命周期由 ui store 管理。
const uiStore = useUiStore()
const { messages } = storeToRefs(uiStore)
</script>

<template>
  <div class="toast-stack">
    <div
      v-for="message in messages"
      :key="message.id"
      class="toast-stack__item"
      :class="`toast-stack__item--${message.tone}`"
    >
      {{ message.text }}
    </div>
  </div>
</template>

<style scoped lang="scss">
.toast-stack {
  position: fixed;
  top: 24px;
  right: 24px;
  z-index: 60;
  display: grid;
  gap: 12px;
}

.toast-stack__item {
  min-width: 240px;
  max-width: 360px;
  padding: 14px 16px;
  border-radius: var(--radius-lg);
  color: #fff;
  box-shadow: var(--shadow-float);
}

.toast-stack__item--success {
  background: #0b7a50;
}

.toast-stack__item--error {
  background: var(--color-error);
}

.toast-stack__item--info {
  background: var(--color-primary);
}
</style>
