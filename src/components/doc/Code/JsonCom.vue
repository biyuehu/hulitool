<template>
  <CodemirrorCom v-model="code" lang="json" /><br>
  <mdui-tooltip content="检查JSON格式是否正确">
    <mdui-button variant="elevated" class="child" @click="code ? checkJson(code) : tips(TIP_MISSING_PARAM)"
      >校验</mdui-button
    >
  </mdui-tooltip>
  <mdui-button variant="filled" class="child" @click="code ? (code = formatJson(code)) : tips(TIP_MISSING_PARAM)"
    >格式化</mdui-button
  >
  <mdui-tooltip content="将代码压缩成一行">
    <mdui-button variant="filled" class="child" @click="code ? (code = zipJson(code)) : tips(TIP_MISSING_PARAM)"
      >压缩</mdui-button
    >
  </mdui-tooltip>
  <mdui-button variant="filled" class="child" @click="copyContent(code)">复制</mdui-button>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import CodemirrorCom from '@/components/CodemirrorCom.vue'
import { formatJson, validateJson, zipJson } from '@/core/codeFormat'
import { copyContent, TIP_MISSING_PARAM, tips } from '@/utils/browser'

const checkJson = (val: string): void => {
  const res = validateJson(val)
  tips(res.ok ? 'JSON格式正确' : `JSON格式错误：${res.error}`)
}

const code = ref<string>('')
</script>
