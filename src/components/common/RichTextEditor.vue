<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'

const modelValue = defineModel<string>({ default: '' })
const editorRef = ref<HTMLDivElement | null>(null)

function syncDom(value: string) {
  if (editorRef.value && editorRef.value.innerHTML !== value) {
    editorRef.value.innerHTML = value
  }
}

function emitContent() {
  modelValue.value = editorRef.value?.innerHTML ?? ''
}

function exec(command: 'bold' | 'insertUnorderedList' | 'formatBlock', value?: string) {
  editorRef.value?.focus()
  document.execCommand(command, false, value)
  emitContent()
}

watch(
  () => modelValue.value,
  (value) => nextTick(() => syncDom(value)),
  { immediate: true },
)
</script>

<template>
  <div class="rich-editor">
    <div class="rich-editor__toolbar">
      <button class="rich-editor__tool" type="button" title="加粗" @click="exec('bold')">B</button>
      <button
        class="rich-editor__tool"
        type="button"
        title="段落"
        @click="exec('formatBlock', 'p')"
      >
        P
      </button>
      <button
        class="rich-editor__tool"
        type="button"
        title="列表"
        @click="exec('insertUnorderedList')"
      >
        •
      </button>
    </div>
    <div
      ref="editorRef"
      class="rich-editor__body"
      contenteditable="true"
      role="textbox"
      aria-multiline="true"
      @input="emitContent"
      @blur="emitContent"
    ></div>
  </div>
</template>
