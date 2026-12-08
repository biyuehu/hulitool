<template>
  <CodemirrorCom v-model="code" lang="html" /><br>
  <mdui-button variant="filled" class="child" @click="code ? (code = formatHtml(code)) : tips(1)">格式化</mdui-button>
  <mdui-tooltip content="将代码压缩成一行">
    <mdui-button variant="filled" class="child" @click="code ? (code = zipHtml(code)) : tips(1)">压缩</mdui-button>
  </mdui-tooltip>
  <mdui-button variant="elevated" class="child" @click="copyContent(code)">复制</mdui-button>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import CodemirrorCom from '@/components/CodemirrorCom.vue'
import { formatHtml, zipHtml } from '@/core/codeFormat'
import { copyContent, tips } from '@/utils/browser'

const code = ref<string>('')
</script>
