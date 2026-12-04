<template>
  <codemirror
    v-model="code"
    :placeholder="options.tips ?? 'Code gose here...'"
    :style="options.style ?? { height: '400px' }"
    :autofocus="true"
    :indent-with-tab="true"
    :tabSize="options.tabsize ?? 4"
    :extensions="extensions"
  />
</template>

<script setup lang="ts">
import type { Extension } from '@codemirror/state'
import { type CSSProperties, inject, ref } from 'vue'
import { Codemirror } from 'vue-codemirror'

type langType = 'html' | 'css' | 'javascript' | 'json'

interface Options {
  lang: langType
  tips?: string
  style?: CSSProperties
  tabsize?: number
}

const code = ref<string | undefined>(inject('code'))
const options = <Options>inject('options')
const modules = import.meta.glob('../../node_modules/@codemirror/**/dist/index.js')

const extensions: Extension[] = []
for (const path in modules) {
  modules[path]().then((mod: unknown) => {
    if (path.match(`/@codemirror/lang-${options.lang}/dist/index.js`)) {
      extensions[0] = (<Record<string, () => Extension>>mod)[options.lang]()
    }
  })
}
</script>
