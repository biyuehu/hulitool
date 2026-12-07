<template>
  <codemirror
    v-model="code"
    :style="{ height: '400px' }"
    :indent-with-tab="true"
    :tab-size="4"
    :extensions="extensions"
  /><br>
  <mdui-button variant="filled" class="child" @click="code ? (code = formatHtml(code)) : tips(1)">格式化</mdui-button>
  <mdui-tooltip content="将代码压缩成一行">
    <mdui-button variant="filled" class="child" @click="code ? (code = zipHtml(code)) : tips(1)">压缩</mdui-button>
  </mdui-tooltip>
  <mdui-button variant="elevated" class="child" @click="copyContent(proxy!, code)">复制</mdui-button>
</template>

<script setup lang="ts">
import { html } from '@codemirror/lang-html'
import { oneDark } from '@codemirror/theme-one-dark'
import BeautifyJs from 'js-beautify'
import { type ComponentInternalInstance, getCurrentInstance, ref } from 'vue'
import { Codemirror } from 'vue-codemirror'
import { copyContent, tips } from '@/function'

const formatHtml = (val: string, tabSize = 4): string => BeautifyJs.html(val, { indent_size: tabSize })
const zipHtml = (val: string): string =>
  val
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/>\s+</g, '><')
    .trim()

const code = ref<string>('')
const extensions = [html(), oneDark]
const { proxy } = <ComponentInternalInstance>getCurrentInstance()
</script>
