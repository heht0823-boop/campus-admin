import { computed, type Ref } from 'vue'
import { LOCAL_MAJOR_REPOSITORY } from '@/data/majors'

export interface HighlightSegment {
  text: string
  matched: boolean
}

function normalizeKeyword(value: string) {
  return value.trim().toLowerCase()
}

/** 将命中的关键字切成可高亮片段，供专业建议列表渲染。 */
export function highlightKeyword(text: string, keyword: string): HighlightSegment[] {
  const normalizedKeyword = normalizeKeyword(keyword)

  if (!normalizedKeyword) {
    return [{ text, matched: false }]
  }

  const lowerText = text.toLowerCase()
  const index = lowerText.indexOf(normalizedKeyword)

  if (index < 0) {
    return [{ text, matched: false }]
  }

  return [
    { text: text.slice(0, index), matched: false },
    { text: text.slice(index, index + normalizedKeyword.length), matched: true },
    { text: text.slice(index + normalizedKeyword.length), matched: false },
  ].filter((item) => item.text)
}

/** 基于本地专业库给输入框提供轻量建议。 */
export function useMajorSuggestions(keyword: Ref<string>, limit = 8) {
  const suggestions = computed(() => {
    const normalizedKeyword = normalizeKeyword(keyword.value)

    if (!normalizedKeyword) {
      return []
    }

    return LOCAL_MAJOR_REPOSITORY.filter((major) => {
      const normalizedMajor = major.toLowerCase()
      return normalizedMajor.includes(normalizedKeyword) && normalizedMajor !== normalizedKeyword
    }).slice(0, limit)
  })

  return {
    suggestions,
    highlightKeyword,
  }
}
