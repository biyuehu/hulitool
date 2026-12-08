<template>
  <CodemirrorCom v-model="code" lang="javascript" />
  <mdui-tooltip content="浏览器环境运行JS">
    <mdui-button variant="elevated" class="child" @click="code ? (result = runJs(code)) : tips(TIP_MISSING_PARAM)"
      >运行</mdui-button
    >
  </mdui-tooltip>
  <mdui-button variant="filled" class="child" @click="code ? (code = formatJs(code)) : tips(TIP_MISSING_PARAM)"
    >格式化</mdui-button
  >
  <mdui-tooltip content="将代码压缩成一行">
    <mdui-button variant="filled" class="child" @click="code ? (code = zipJs(code)) : tips(TIP_MISSING_PARAM)"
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
import { formatJs, zipJs } from '@/core/codeFormat'
import { copyContent, TIP_MISSING_PARAM, tips } from '@/utils/browser'

const sandboxRef = ref<HTMLIFrameElement>()
const runJs = (val: string): string => {
  const ifrw = sandboxRef.value?.contentWindow
  if (!ifrw) return ''
  ifrw.document.open()
  const wrapped =
    `<script>for(let key in console){console[key]=(...params)=>document.write(params + '<br>');};try{${val}}catch(error){console.log(error)}</` +
    'script>'
  ifrw.document.write(wrapped)
  ifrw.document.close()
  let out: string = ifrw.document.body.innerHTML
  if (out.toLowerCase().includes('error')) out = `<span style="color:red">${out}</span>`
  return out
}

const code = ref<string>(''),
  result = ref<string>('')
</script>
