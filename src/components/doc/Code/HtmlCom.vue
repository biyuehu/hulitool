<template>
  <CodemirrorCom v-model="code" lang="html" /><br>
  <mdui-button variant="filled" class="child" @click="code ? (code = formatHtml(code)) : tips(1)">格式化</mdui-button>
  <mdui-tooltip content="将代码压缩成一行">
    <mdui-button variant="filled" class="child" @click="code ? (code = zipHtml(code)) : tips(1)">压缩</mdui-button>
  </mdui-tooltip>
  <mdui-button variant="elevated" class="child" @click="copyContent(code)">复制</mdui-button>
</template>

<script setup lang="ts">
import BeautifyJs from 'js-beautify'
import { ref } from 'vue'
import CodemirrorCom from '@/components/CodemirrorCom.vue'
import { copyContent, tips } from '@/function'

const formatHtml = (val: string, tabSize = 4): string => BeautifyJs.html(val, { indent_size: tabSize })
const zipHtml = (val: string): string => {
  if (val.length === 0) return ''
  return val
    .replace(/<!--([\s\S]*?)-->|<!--/g, '')
    .replace(/( * )/g, ' ')
    .replace(/\/\*[\s\S]*?\*\/|([^\\:]|^)\/\/.*$/gm, '$1')
    .replace(/;+/g, ';')
    .replace(/\n/g, '')
    .replace(', ', ',')
    .replace('> <', '><')
    .replace('" ', '"')
    .replace(', ', ',')
}

const code = ref<string>('')
</script>
