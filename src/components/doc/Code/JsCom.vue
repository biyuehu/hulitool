<template>
  <codemirror
    v-model="code"
    :style="{ height: '400px' }"
    :indent-with-tab="true"
    :tab-size="4"
    :extensions="extensions"
  /><br>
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
  <mdui-button variant="filled" class="child" @click="copyContent(proxy!, code)">复制</mdui-button>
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
import { type ComponentInternalInstance, getCurrentInstance, ref } from 'vue'
import { Codemirror } from 'vue-codemirror'
import { copyContent, tips } from '@/function'

const formatJs = (val: string, tabSize = 4): string => BeautifyJs.js(val, { indent_size: tabSize })
const zipJs = (val: string): string => val.replace(/\s+/g, ' ').trim()
const runJs = (val: string): string => {
  try {
    const out = new Function(val)()
    return out !== void 0 ? String(out) : '运行成功（无返回值）'
  } catch (err) {
    tips(`运行出错：${err}`, 'red')
    return String(err)
  }
}

const code = ref<string>(''),
  result = ref<string>('')
const extensions = [javascript(), oneDark]
const { proxy } = <ComponentInternalInstance>getCurrentInstance()
</script>
