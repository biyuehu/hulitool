<template>
  <codemirror
    v-model="code"
    :style="{ height: '400px' }"
    :indent-with-tab="true"
    :tab-size="4"
    :extensions="extensions"
  /><br>
  <mdui-tooltip content="检查JSON格式是否正确">
    <mdui-button variant="elevated" class="child" @click="code ? checkJson(code) : tips(1)">校验</mdui-button>
  </mdui-tooltip>
  <mdui-tooltip content="将值里的字符进行Unicode编码">
    <mdui-button variant="elevated" class="child" @click="code ? code : tips(1)">编码</mdui-button>
  </mdui-tooltip>
  <mdui-tooltip content="从Unicode解码">
    <mdui-button variant="elevated" class="child" @click="code ? code : tips(1)">解码</mdui-button>
  </mdui-tooltip>
  <mdui-button variant="filled" class="child" @click="code ? (code = formatJson(code)) : tips(1)">格式化</mdui-button>
  <mdui-tooltip content="将代码压缩成一行">
    <mdui-button variant="filled" class="child" @click="code ? (code = zipJson(code)) : tips(1)">压缩</mdui-button>
  </mdui-tooltip>
  <mdui-button variant="filled" class="child" @click="copyContent(proxy!, code)">复制</mdui-button>
</template>

<script setup lang="ts">
import { javascript } from '@codemirror/lang-javascript'
import { oneDark } from '@codemirror/theme-one-dark'
import BeautifyJs from 'js-beautify'
import { type ComponentInternalInstance, getCurrentInstance, ref } from 'vue'
import { Codemirror } from 'vue-codemirror'
import { copyContent, tips } from '@/function'

const checkJson = (val: string): void => {
  try {
    JSON.parse(val)
    tips('JSON格式正确', 'green')
  } catch (err) {
    tips(`JSON格式错误：${err}`, 'red')
  }
}
const formatJson = (val: string, tabSize = 4): string => BeautifyJs.js(val, { indent_size: tabSize })
const zipJson = (val: string): string => {
  try {
    return JSON.stringify(JSON.parse(val))
  } catch {
    return val.replace(/\s+/g, '')
  }
}

const code = ref<string>('')
const extensions = [javascript(), oneDark]
const { proxy } = <ComponentInternalInstance>getCurrentInstance()
</script>
