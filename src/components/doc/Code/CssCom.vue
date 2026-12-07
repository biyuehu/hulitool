<template>
  <CodemirrorCom v-model="code" lang="css" /><br>
  <mdui-button variant="filled" class="child" @click="code ? (code = formatCss(code)) : tips(1)">格式化</mdui-button>
  <mdui-tooltip content="将代码压缩成一行">
    <mdui-button variant="filled" class="child" @click="code ? (code = zipCss(code)) : tips(1)">压缩</mdui-button>
  </mdui-tooltip>
  <mdui-button variant="elevated" class="child" @click="copyContent(code)">复制</mdui-button>
</template>

<script setup lang="ts">
import BeautifyJs from 'js-beautify'
import { ref } from 'vue'
import CodemirrorCom from '@/components/CodemirrorCom.vue'
import { copyContent, tips } from '@/function'

const formatCss = (val: string, tabSize = 4): string => BeautifyJs.css(val, { indent_size: tabSize })
const zipCss = (val: string): string =>
  val
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s*([{}:;,])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim()

const code = ref<string>('')
</script>
