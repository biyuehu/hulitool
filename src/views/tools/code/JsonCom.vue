<template>
  <div class="tool-stack">
    <CodemirrorCom v-model="code" lang="json" />
    <div class="flex-wrap-row-center">
      <mdui-tooltip content="检查JSON格式是否正确">
        <mdui-button variant="elevated" @click="code ? checkJson(code) : tipError(TIP_MISSING_PARAM)">校验</mdui-button>
      </mdui-tooltip>
      <mdui-tooltip content="将值里的字符进行Unicode编码">
        <mdui-button variant="elevated" @click="code ? encodeJson(code) : tipError(TIP_MISSING_PARAM)"
          >编码</mdui-button
        >
      </mdui-tooltip>
      <mdui-tooltip content="从Unicode解码">
        <mdui-button variant="elevated" @click="code ? decodeJson(code) : tipError(TIP_MISSING_PARAM)"
          >解码</mdui-button
        >
      </mdui-tooltip>
      <mdui-button variant="filled" @click="code ? (code = formatJson(code)) : tipError(TIP_MISSING_PARAM)"
        >格式化</mdui-button
      >
      <mdui-tooltip content="将代码压缩成一行">
        <mdui-button variant="filled" @click="code ? (code = zipJson(code)) : tipError(TIP_MISSING_PARAM)"
          >压缩</mdui-button
        >
      </mdui-tooltip>
      <mdui-button variant="filled" @click="copyContent(code)">复制</mdui-button>
    </div>
    <mdui-card v-if="checkResult" class="panel-card">
      <h4 class="card-heading">校验结果</h4>
      <span :style="{ color: checkResult.ok ? 'green' : 'red' }">{{ checkResult.message }}</span>
    </mdui-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import CodemirrorCom from '@/components/CodemirrorCom.vue'
import { decodeJsonUnicode, encodeJsonUnicode, formatJson, validateJson, zipJson } from '@/core/codeFormat'
import { copyContent, TIP_MISSING_PARAM, tipError } from '@/utils/browser'

interface CheckResult {
  ok: boolean
  message: string
}

const checkResult = ref<CheckResult | null>(null)

const checkJson = (val: string): void => {
  const res = validateJson(val)
  checkResult.value = res.ok
    ? { ok: true, message: 'JSON格式正确' }
    : { ok: false, message: `JSON格式错误：${res.error}` }
}

const encodeJson = (val: string): void => {
  try {
    code.value = encodeJsonUnicode(val)
    checkResult.value = null
  } catch (err) {
    checkResult.value = { ok: false, message: `JSON格式错误：${err}` }
  }
}

const decodeJson = (val: string): void => {
  try {
    code.value = decodeJsonUnicode(val)
    checkResult.value = null
  } catch (err) {
    checkResult.value = { ok: false, message: `JSON格式错误：${err}` }
  }
}

const code = ref<string>('')
</script>
