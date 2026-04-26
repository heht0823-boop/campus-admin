import { reactive, ref } from 'vue'
import { useUiStore } from '@/stores/ui'
import type { Validator } from '@/utils/validators'

export type FormRules<TModel extends object> = Partial<{
  [K in keyof TModel]: Validator<TModel[K], TModel>[]
}>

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

  function clearErrors() {
    Object.keys(errors).forEach((key) => {
      delete errors[key]
    })
  }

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
