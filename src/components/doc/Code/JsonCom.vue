<template>
  <codemirror
    v-model="code"
    :style="{ height: '400px' }"
    :autofocus="true"
    :indent-with-tab="true"
    :tabSize="4"
    :extensions="extensions"
  /><br>
  <button
    type="button"
    @click="code ? checkJson(code) : tips(1)"
    class="child mdui-btn mdui-btn-dense mdui-btn-raised mdui-ripple"
    mdui-tooltip="{content: '检查JSON格式是否正确'}"
  >
    校验
  </button>
  <button
    type="button"
    @click="code ? code : tips(1)"
    class="child mdui-btn mdui-btn-dense mdui-btn-raised mdui-ripple"
    mdui-tooltip="{content: '将值里的字符进行Unicode编码'}"
  >
    编码
  </button>
  <button
    type="button"
    @click="code ? code : tips(1)"
    class="child mdui-btn mdui-btn-dense mdui-btn-raised mdui-ripple"
    mdui-tooltip="{content: '从Unicode解码'}"
  >
    解码
  </button>
  <button
    type="button"
    @click="code ? (code = formatJson(code)) : tips(1)"
    class="child mdui-btn mdui-btn-dense mdui-color-theme-accent mdui-btn-raised mdui-ripple"
  >
    格式化
  </button>
  <button
    type="button"
    @click="code ? (code = zipJson(code)) : tips(1)"
    class="child mdui-btn mdui-btn-dense mdui-color-theme-accent mdui-btn-raised mdui-ripple"
    mdui-tooltip="{content: '将代码压缩成一行'}"
  >
    压缩
  </button>
  <button
    type="button"
    @click="copyContent(proxy!, code)"
    class="child mdui-btn mdui-btn-dense mdui-color-theme-accent mdui-btn-raised mdui-ripple"
  >
    复制
  </button>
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
