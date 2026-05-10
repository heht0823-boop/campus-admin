export type ValidatorResult = true | string
export type Validator<TValue = unknown, TModel = unknown> = (
  value: TValue,
  model: TModel,
) => ValidatorResult

const mobilePattern = /^1[3-9]\d{9}$/
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const semesterPattern = /^20\d{2}-20\d{2}-[12]$/
const accountPattern = /^[A-Za-z]{2,4}\d{4,12}$|^\d{6,18}$/
const idCardPattern = /^[1-9]\d{5}(18|19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[\dXx]$/
const trailingPunctuationPattern = /[。.!！?？]+$/g

function isBlank(value: unknown) {
  return value == null || String(value).trim() === ''
}

export function stripTrailingPunctuation(text: string) {
  return text.trim().replace(trailingPunctuationPattern, '')
}

export function required(label: string): Validator {
  return (value) => (isBlank(value) ? `请填写${label}` : true)
}

export function accountId(label = '学号或工号'): Validator<string | undefined> {
  return (value) => accountPattern.test(String(value ?? '').trim()) || `${label}格式不正确`
}

export function mobile(label = '手机号'): Validator<string | undefined> {
  return (value) => {
    if (isBlank(value)) {
      return true
    }

    return mobilePattern.test(String(value).trim()) || `${label}格式需为 11 位大陆手机号`
  }
}

export function email(label = '邮箱'): Validator<string | undefined> {
  return (value) => {
    if (isBlank(value)) {
      return true
    }

    return emailPattern.test(String(value).trim()) || `${label}格式不正确`
  }
}

export function semester(label = '学期'): Validator<string | undefined> {
  return (value) =>
    semesterPattern.test(String(value ?? '').trim()) || `${label}格式需为 2025-2026-1`
}

export function positiveNumber(label: string): Validator<number | string | null | undefined> {
  return (value) => {
    if (value == null || value === '') {
      return true
    }

    return Number(value) > 0 || `${label}必须大于 0`
  }
}

export function minNumber(
  label: string,
  min: number,
): Validator<number | string | null | undefined> {
  return (value) => {
    if (value == null || value === '') {
      return true
    }

    return Number(value) >= min || `${label}不能小于 ${min}`
  }
}

export function idCard(label = '身份证号'): Validator<string | undefined> {
  return (value) => {
    const nextValue = String(value ?? '').trim()

    if (!idCardPattern.test(nextValue)) {
      return `${label}格式不正确`
    }

    const factors = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2]
    const checks = ['1', '0', 'X', '9', '8', '7', '6', '5', '4', '3', '2']
    const sum = factors.reduce((total, factor, index) => {
      const digit = Number(nextValue[index])
      return total + digit * factor
    }, 0)

    return checks[sum % 11] === nextValue[17]?.toUpperCase() || `${label}校验位不正确`
  }
}
