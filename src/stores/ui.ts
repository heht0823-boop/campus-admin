import { ref } from 'vue'
import { defineStore } from 'pinia'
import { stripTrailingPunctuation } from '@/utils/validators'

export interface MessageItem {
  id: number
  tone: 'success' | 'error' | 'info'
  text: string
}

export interface ConfirmOptions {
  title: string
  message: string
  confirmText?: string
  cancelText?: string
  tone?: 'primary' | 'danger'
  icon?: string
}

export interface ConfirmState extends Required<ConfirmOptions> {
  open: boolean
}

/**
 * 全局 UI 状态。
 *
 * 统一管理 Toast 消息队列和确认弹窗，避免页面各自维护临时反馈组件。
 */
export const useUiStore = defineStore('ui', () => {
  const messages = ref<MessageItem[]>([])
  const confirmState = ref<ConfirmState>({
    open: false,
    title: '',
    message: '',
    confirmText: '确认',
    cancelText: '取消',
    tone: 'primary',
    icon: '',
  })
  const confirmResolver = ref<((value: boolean) => void) | null>(null)

  /** 推入一条短提示，并在固定时间后自动移除。 */
  function push(text: string, tone: MessageItem['tone'] = 'info') {
    const item: MessageItem = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      tone,
      text: stripTrailingPunctuation(text),
    }

    messages.value = [...messages.value, item]
    window.setTimeout(() => remove(item.id), 2800)
  }

  /** 手动移除指定 Toast。 */
  function remove(id: number) {
    messages.value = messages.value.filter((item) => item.id !== id)
  }

  /** 打开确认弹窗，并以 Promise 形式返回用户选择。 */
  function confirm(options: ConfirmOptions) {
    if (confirmResolver.value) {
      confirmResolver.value(false)
    }

    confirmState.value = {
      open: true,
      title: stripTrailingPunctuation(options.title),
      message: stripTrailingPunctuation(options.message),
      confirmText: options.confirmText ?? '确认',
      cancelText: options.cancelText ?? '取消',
      tone: options.tone ?? 'primary',
      icon: options.icon ?? '',
    }

    return new Promise<boolean>((resolve) => {
      confirmResolver.value = resolve
    })
  }

  /** 关闭确认弹窗并结算等待中的 Promise。 */
  function resolveConfirm(value: boolean) {
    confirmState.value.open = false
    confirmResolver.value?.(value)
    confirmResolver.value = null
  }

  return { messages, confirmState, push, remove, confirm, resolveConfirm }
})
