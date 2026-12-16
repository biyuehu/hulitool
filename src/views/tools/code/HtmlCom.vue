<template>
  <div class="tool-stack">
    <CodemirrorCom v-model="code" lang="html" />
    <div class="flex-wrap-row-center">
      <mdui-button variant="filled" @click="code ? (code = formatHtml(code)) : tipError(TIP_MISSING_PARAM)"
        >格式化</mdui-button
      >
      <mdui-tooltip content="将代码压缩成一行">
        <mdui-button variant="filled" @click="code ? (code = zipHtml(code)) : tipError(TIP_MISSING_PARAM)"
          >压缩</mdui-button
        >
      </mdui-tooltip>
      <mdui-button variant="elevated" @click="copyContent(code)">复制</mdui-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import CodemirrorCom from '@/components/CodemirrorCom.vue'
import { formatHtml, zipHtml } from '@/core/codeFormat'
import { copyContent, TIP_MISSING_PARAM, tipError } from '@/utils/browser'

const code = ref<string>('')
</script>
