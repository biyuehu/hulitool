<template>
  <div
    ref="editorRef"
    :style="{
      height: '400px',
      width: '100%',
      borderRadius: '4px',
      overflow: 'hidden',
      backgroundColor: isDark ? '#282c34' : '#ffffff',
      color: isDark ? '#abb2bf' : '#24292f',
      border: isDark ? 'none' : '1px solid rgb(var(--mdui-color-outline-variant))',
    }"
  ></div>
</template>

<script setup lang="ts">
import { css } from '@codemirror/lang-css'
import { html } from '@codemirror/lang-html'
import { javascript } from '@codemirror/lang-javascript'
import { json } from '@codemirror/lang-json'
import { Compartment, type Extension } from '@codemirror/state'
import { oneDark } from '@codemirror/theme-one-dark'
import { basicSetup, EditorView } from 'codemirror'
import { storeToRefs } from 'pinia'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useMainStore } from '@/store'

type LangType = 'html' | 'css' | 'javascript' | 'json' | 'text'

const props = defineProps<{ modelValue: string; lang: LangType }>()
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const langMap: Record<LangType, () => Extension[]> = {
  html: () => [html()],
  css: () => [css()],
  javascript: () => [javascript()],
  json: () => [json()],
  text: () => [],
}
const editorRef = ref<HTMLDivElement>()
const themeCompartment = new Compartment()
let view: EditorView | null = null

const { settings } = storeToRefs(useMainStore())
const darkMedia = window.matchMedia('(prefers-color-scheme: dark)')
const prefersDark = ref(darkMedia.matches)
const onMediaChange = (e: MediaQueryListEvent): void => {
  prefersDark.value = e.matches
}
const isDark = computed(
  () => settings.value.theme.layout === 'dark' || (settings.value.theme.layout === 'auto' && prefersDark.value),
)

const darkBaseTheme = EditorView.theme(
  {
    '&': { height: '100%', backgroundColor: '#282c34', color: '#abb2bf' },
    '.cm-scroller': { overflow: 'auto' },
    '.cm-gutters': { backgroundColor: '#282c34', color: '#7d8799', border: 'none' },
    '.cm-content': { caretColor: '#528bff' },
    '.cm-cursor, .cm-dropCursor': { borderLeftColor: '#528bff' },
  },
  { dark: true },
)

const lightBaseTheme = EditorView.theme(
  {
    '&': { height: '100%', backgroundColor: '#ffffff', color: '#24292f' },
    '.cm-scroller': { overflow: 'auto' },
    '.cm-gutters': { backgroundColor: '#f6f8fa', color: '#6e7781', borderRight: '1px solid #d0d7de' },
    '.cm-content': { caretColor: '#0969da' },
    '.cm-cursor, .cm-dropCursor': { borderLeftColor: '#0969da' },
  },
  { dark: false },
)

const getThemeExtension = (dark: boolean): Extension => (dark ? [oneDark, darkBaseTheme] : lightBaseTheme)

onMounted(() => {
  darkMedia.addEventListener('change', onMediaChange)
  if (!editorRef.value) return
  view = new EditorView({
    doc: props.modelValue,
    extensions: [
      basicSetup,
      ...langMap[props.lang](),
      themeCompartment.of(getThemeExtension(isDark.value)),
      EditorView.updateListener.of((u) => {
        if (u.docChanged) emit('update:modelValue', u.state.doc.toString())
      }),
    ],
    parent: editorRef.value,
    root: document,
  })
})

watch(isDark, (dark) => {
  if (view) view.dispatch({ effects: themeCompartment.reconfigure(getThemeExtension(dark)) })
})

watch(
  () => props.modelValue,
  (val) => {
    if (view && val !== view.state.doc.toString()) {
      view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: val } })
    }
  },
)

onBeforeUnmount(() => {
  darkMedia.removeEventListener('change', onMediaChange)
  if (view) view.destroy()
})
</script>

<style scoped>
.cm-wrapper {
  height: 400px;
  width: 100%;
  border-radius: 4px;
  overflow: hidden;
}
</style>
