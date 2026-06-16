<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useUiStore } from '@/stores/ui'

// 全局确认弹窗，所有页面通过 uiStore.confirm 以 Promise 方式调用。
const uiStore = useUiStore()
const { confirmState } = storeToRefs(uiStore)
</script>

<template>
  <teleport to="body">
    <transition name="confirm-fade">
      <div v-if="confirmState.open" class="confirm-dialog" role="alertdialog" aria-modal="true">
        <button
          class="confirm-dialog__backdrop"
          type="button"
          aria-label="取消操作"
          @click="uiStore.resolveConfirm(false)"
        ></button>
        <section class="confirm-dialog__panel surface-card">
          <div class="confirm-dialog__icon admin-icon" aria-hidden="true">
            <img :src="confirmState.icon" alt="" />
          </div>
          <div class="confirm-dialog__content">
            <h2>{{ confirmState.title }}</h2>
            <p>{{ confirmState.message }}</p>
          </div>
          <footer class="confirm-dialog__footer">
            <button
              class="admin-button admin-button--secondary"
              type="button"
              @click="uiStore.resolveConfirm(false)"
            >
              {{ confirmState.cancelText }}
            </button>
            <button
              class="admin-button"
              :class="
                confirmState.tone === 'danger' ? 'admin-button--danger' : 'admin-button--primary'
              "
              type="button"
              @click="uiStore.resolveConfirm(true)"
            >
              {{ confirmState.confirmText }}
            </button>
          </footer>
        </section>
      </div>
    </transition>
  </teleport>
</template>

<style scoped lang="scss">
.confirm-dialog {
  position: fixed;
  inset: 0;
  z-index: 70;
  display: grid;
  place-items: center;
  padding: 20px;
}

.confirm-dialog__backdrop {
  position: absolute;
  inset: 0;
  border: 0;
  background: rgba(8, 25, 47, 0.56);
  backdrop-filter: blur(8px);
}

.confirm-dialog__panel {
  position: relative;
  z-index: 1;
  width: min(440px, 100%);
  padding: 24px;
  display: grid;
  gap: 18px;
  border-radius: var(--radius-lg);
}

.confirm-dialog__icon {
  width: 48px;
  height: 48px;
}

.confirm-dialog__content {
  display: grid;
  gap: 8px;

  h2,
  p {
    margin: 0;
  }

  h2 {
    font: var(--font-h2);
  }

  p {
    color: var(--color-on-surface-variant);
    line-height: 1.7;
  }
}

.confirm-dialog__footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.confirm-fade-enter-active,
.confirm-fade-leave-active {
  transition: opacity 0.18s ease;
}

.confirm-fade-enter-from,
.confirm-fade-leave-to {
  opacity: 0;
}
</style>
