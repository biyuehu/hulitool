<template>
  <CodemirrorCom v-model="code" lang="css" /><br>
  <mdui-button variant="filled" class="child" @click="code ? (code = formatCss(code)) : tipError(TIP_MISSING_PARAM)"
    >格式化</mdui-button
  >
  <mdui-tooltip content="将代码压缩成一行">
    <mdui-button variant="filled" class="child" @click="code ? (code = zipCss(code)) : tipError(TIP_MISSING_PARAM)"
      >压缩</mdui-button
    >
  </mdui-tooltip>
  <mdui-button variant="elevated" class="child" @click="copyContent(code)">复制</mdui-button>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import CodemirrorCom from '@/components/CodemirrorCom.vue'
import { formatCss, zipCss } from '@/core/codeFormat'
import { copyContent, TIP_MISSING_PARAM, tipError } from '@/utils/browser'

const code = ref<string>('')
</script>
