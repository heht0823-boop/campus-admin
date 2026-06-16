<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, useSlots, watch } from 'vue'

// 基础弹窗：统一遮罩、滚动锁定、Esc 关闭和底部插槽行为。
const modelValue = defineModel<boolean>({ default: false })

const props = withDefaults(
  defineProps<{
    title: string
    subtitle?: string
    width?: string
    closeOnBackdrop?: boolean
    closeOnEsc?: boolean
  }>(),
  {
    width: 'min(960px, calc(100vw - 32px))',
    closeOnBackdrop: true,
    closeOnEsc: true,
  },
)

const hasFooter = computed(() => Boolean(useSlots().footer))

/** 关闭弹窗并同步 v-model。 */
function close() {
  modelValue.value = false
}

/** 按配置决定点击遮罩是否关闭。 */
function handleBackdropClick() {
  if (props.closeOnBackdrop) {
    close()
  }
}

/** 处理全局 Esc 快捷关闭。 */
function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && props.closeOnEsc && modelValue.value) {
    close()
  }
}

watch(
  () => modelValue.value,
  (isOpen) => {
    document.body.style.overflow = isOpen ? 'hidden' : ''
  },
  { immediate: true },
)

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  document.body.style.overflow = ''
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <teleport to="body">
    <transition name="base-modal-fade">
      <div v-if="modelValue" class="base-modal" aria-modal="true" role="dialog">
        <div class="base-modal__backdrop" @click="handleBackdropClick"></div>
        <section class="base-modal__panel surface-card" :style="{ width }">
          <header class="base-modal__header">
            <div class="base-modal__title">
              <p class="base-modal__eyebrow">Admin Console</p>
              <h2>{{ title }}</h2>
              <p v-if="subtitle">{{ subtitle }}</p>
            </div>
            <button class="base-modal__close" type="button" aria-label="关闭弹窗" @click="close">
              ×
            </button>
          </header>

          <div class="base-modal__body">
            <slot />
          </div>

          <footer v-if="hasFooter" class="base-modal__footer">
            <slot name="footer" :close="close" />
          </footer>
        </section>
      </div>
    </transition>
  </teleport>
</template>

<style scoped lang="scss">
.base-modal {
  position: fixed;
  inset: 0;
  z-index: 40;
  display: grid;
  place-items: center;
  padding: 16px;
}

.base-modal__backdrop {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at top, rgba(90, 152, 255, 0.16), transparent 24%), rgba(8, 25, 47, 0.54);
  backdrop-filter: blur(10px);
}

.base-modal__panel {
  position: relative;
  z-index: 1;
  overflow: hidden;
  max-height: calc(100vh - 32px);
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  border-radius: var(--radius-xl);
  box-shadow: 0 24px 80px rgba(0, 24, 52, 0.28);
}

.base-modal__header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  padding: 24px 24px 20px;
  border-bottom: 1px solid var(--color-surface-container-highest);
  background:
    linear-gradient(135deg, rgba(47, 103, 231, 0.08), rgba(255, 255, 255, 0.92)),
    var(--color-surface-container-lowest);
}

.base-modal__title {
  display: grid;
  gap: 6px;

  h2,
  p {
    margin: 0;
  }
}

.base-modal__eyebrow {
  color: var(--color-primary);
  font: var(--font-label-caps);
}

.base-modal__body {
  padding: 24px;
  overflow: auto;
}

.base-modal__footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 18px 24px 24px;
  border-top: 1px solid var(--color-surface-container-highest);
  background: var(--color-surface-container-lowest);
}

.base-modal__close {
  width: 42px;
  height: 42px;
  border: 1px solid var(--color-outline-variant);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.8);
  color: var(--color-on-surface-variant);
  font-size: 28px;
  line-height: 1;
}

.base-modal-fade-enter-active,
.base-modal-fade-leave-active {
  transition: opacity 0.2s ease;
}

.base-modal-fade-enter-from,
.base-modal-fade-leave-to {
  opacity: 0;
}
</style>
