<template>
  <div
    ref="editorRef"
    style="height: 400px; width: 100%; background-color: #282c34; color: #abb2bf; border-radius: 4px; overflow: hidden;"
  ></div>
</template>

<script setup lang="ts">
import { css } from '@codemirror/lang-css'
import { html } from '@codemirror/lang-html'
import { javascript } from '@codemirror/lang-javascript'
import { json } from '@codemirror/lang-json'
import type { Extension } from '@codemirror/state'
import { oneDark } from '@codemirror/theme-one-dark'
import { basicSetup, EditorView } from 'codemirror'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

type LangType = 'html' | 'css' | 'javascript' | 'json'

const props = defineProps<{ modelValue: string; lang: LangType }>()
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const langMap: Record<LangType, () => Extension> = { html, css, javascript, json }
const editorRef = ref<HTMLDivElement>()
let view: EditorView | null = null

const baseTheme = EditorView.theme(
  {
    '&': { height: '400px', backgroundColor: '#282c34', color: '#abb2bf' },
    '.cm-scroller': { overflow: 'auto' },
    '.cm-gutters': { backgroundColor: '#282c34', color: '#7d8799', border: 'none' },
    '.cm-content': { caretColor: '#528bff' },
    '.cm-cursor, .cm-dropCursor': { borderLeftColor: '#528bff' },
  },
  { dark: true },
)

onMounted(() => {
  if (!editorRef.value) return
  view = new EditorView({
    doc: props.modelValue,
    extensions: [
      basicSetup,
      langMap[props.lang](),
      oneDark,
      baseTheme,
      EditorView.updateListener.of((u) => {
        if (u.docChanged) emit('update:modelValue', u.state.doc.toString())
      }),
    ],
    parent: editorRef.value,
    root: document,
  })
})

watch(
  () => props.modelValue,
  (val) => {
    if (view && val !== view.state.doc.toString()) {
      view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: val } })
    }
  },
)

onBeforeUnmount(() => view?.destroy())
</script>
