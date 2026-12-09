<template>
  <CodemirrorCom v-model="code" lang="javascript" />
  <mdui-tooltip content="浏览器环境运行JS">
    <mdui-button variant="elevated" class="child" @click="code ? (result = runJs(code)) : tipError(TIP_MISSING_PARAM)"
      >运行</mdui-button
    >
  </mdui-tooltip>
  <mdui-tooltip content="加密JavaScript代码并压缩">
    <mdui-button
      variant="elevated"
      class="child"
      @click="code ? (code = obfuscateJs(code)) : tipError(TIP_MISSING_PARAM)"
      >混淆</mdui-button
    >
  </mdui-tooltip>
  <mdui-button variant="filled" class="child" @click="code ? (code = formatJs(code)) : tipError(TIP_MISSING_PARAM)"
    >格式化</mdui-button
  >
  <mdui-tooltip content="将代码压缩成一行">
    <mdui-button variant="filled" class="child" @click="code ? (code = zipJs(code)) : tipError(TIP_MISSING_PARAM)"
      >压缩</mdui-button
    >
  </mdui-tooltip>
  <mdui-button variant="filled" class="child" @click="copyContent(code)">复制</mdui-button>
  <mdui-card style="width: 100%; padding: 16px; margin-top: 12px;">
    <h4 style="margin: 0 0 8px;">Output</h4>
    <span v-html="result"></span>
  </mdui-card>
  <iframe ref="sandboxRef" v-show="false" title="JS 运行沙箱"></iframe>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import CodemirrorCom from '@/components/CodemirrorCom.vue'
import { formatJs, obfuscateJs, zipJs } from '@/core/codeFormat'
import { copyContent, TIP_MISSING_PARAM, tipError } from '@/utils/browser'

const sandboxRef = ref<HTMLIFrameElement>()
const escapeHtml = (text: string): string => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const runJs = (val: string): string => {
  const ifrw = sandboxRef.value ? sandboxRef.value.contentWindow : null
  if (!ifrw) return ''
  const safeCode = JSON.stringify(val).replace(/</g, '\\u003c')
  ifrw.document.open()
  const wrapped =
    `<script>(()=>{const _esc=${escapeHtml.toString()};for(const key in console){console[key]=(...params)=>document.write(_esc(params.join(' '))+'<br>');}try{(0,eval)(${safeCode})}catch(error){document.write('<span style="color:red">'+_esc(String(error))+'</span>')}})()</` +
    'script>'
  ifrw.document.write(wrapped)
  ifrw.document.close()
  return ifrw.document.body.innerHTML
}

const code = ref<string>(''),
  result = ref<string>('')
</script>
