import { reactive, ref } from 'vue'
import { useUiStore } from '@/stores/ui'
import type { Validator } from '@/utils/validators'

export type FormRules<TModel extends object> = Partial<{
  [K in keyof TModel]: Validator<TModel[K], TModel>[]
}>

/**
 * 管理后台表单通用提交器。
 *
 * 负责校验、错误收集、提交中状态和 Toast 提示，页面只需要关心具体提交动作。
 */
export function useAdminForm<TModel extends object>(
  model: TModel,
  options: {
    rules?: FormRules<TModel>
    onSubmit: () => Promise<void>
  },
) {
  const uiStore = useUiStore()
  const errors = reactive<Record<string, string>>({})
  const isSubmitting = ref(false)

  /** 清空上一轮校验错误。 */
  function clearErrors() {
    Object.keys(errors).forEach((key) => {
      delete errors[key]
    })
  }

  /** 按字段顺序执行校验，遇到第一个错误立即停止并提示。 */
  function validate() {
    clearErrors()

    for (const field of Object.keys(options.rules ?? {}) as Array<keyof TModel>) {
      const validators = options.rules?.[field] ?? []

      for (const validator of validators) {
        const result = validator(model[field], model)

        if (result !== true) {
          errors[String(field)] = result
          uiStore.push(result, 'error')
          return false
        }
      }
    }

    return true
  }

  /** 防重复提交，并保证异常后也能恢复提交按钮状态。 */
  async function submit() {
    if (isSubmitting.value || !validate()) {
      return
    }

    isSubmitting.value = true

    try {
      await options.onSubmit()
    } finally {
      isSubmitting.value = false
    }
  }

  /** 供模板读取某个字段的错误信息。 */
  function fieldError(field: keyof TModel) {
    return errors[String(field)] ?? ''
  }

  return {
    errors,
    isSubmitting,
    validate,
    submit,
    fieldError,
  }
}
