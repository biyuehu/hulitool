<template>
  <CodemirrorCom v-model="code" lang="javascript" />
  <mdui-tooltip content="浏览器环境运行JS">
    <mdui-button variant="elevated" class="child" @click="code ? (result = runJs(code)) : tips(1)">运行</mdui-button>
  </mdui-tooltip>
  <mdui-tooltip content="加密JavaScript代码并压缩">
    <mdui-button variant="elevated" class="child" @click="code ? code : tips(1)">混淆</mdui-button>
  </mdui-tooltip>
  <mdui-button variant="filled" class="child" @click="code ? (code = formatJs(code)) : tips(1)">格式化</mdui-button>
  <mdui-tooltip content="将代码压缩成一行">
    <mdui-button variant="filled" class="child" @click="code ? (code = zipJs(code)) : tips(1)">压缩</mdui-button>
  </mdui-tooltip>
  <mdui-button variant="filled" class="child" @click="copyContent(code)">复制</mdui-button>
  <mdui-card style="width: 100%; padding: 16px; margin-top: 12px;">
    <h4 style="margin: 0 0 8px;">Output</h4>
    <span v-html="result"></span>
  </mdui-card>
  <iframe v-show="false" title="JS 运行沙箱"></iframe>
</template>

<script setup lang="ts">
import { javascript } from '@codemirror/lang-javascript'
import { oneDark } from '@codemirror/theme-one-dark'
import BeautifyJs from 'js-beautify'
import { ref } from 'vue'
import { Codemirror } from 'vue-codemirror'
import { copyContent, tips } from '@/function'
import CodemirrorCom from '@/components/CodemirrorCom.vue'

const formatJs = (val: string, tabSize = 4): string => BeautifyJs.js(val, { indent_size: tabSize })
const zipJs = (val: string): string => {
  if (val.length === 0) return ''
  return val
    .replace(/( * )/g, ' ')
    .replace(/\/\*[\s\S]*?\*\/|([^\\:]|^)\/\/.*$/gm, '$1')
    .replace(/;+/g, ';')
    .replace(/\n/g, '')
}
const runJs = (val: string): string => {
  const ifrw = <Window>(<HTMLIFrameElement>document.querySelector('iframe')).contentWindow
  ifrw.document.open()
  const wrapped = `<script>for(let key in console){console[key]=(...params)=>document.write(params + '<br>');};try{${val}}catch(error){console.log(error)}</` + 'script>'
  ifrw.document.write(wrapped)
  ifrw.document.close()
  let out: string = ifrw.document.body.innerHTML
  if (out.toLowerCase().includes('error')) out = `<span style="color:red">${out}</span>`
  return out
}

const code = ref<string>(''),
  result = ref<string>('')
const extensions = [javascript(), oneDark]
</script>
