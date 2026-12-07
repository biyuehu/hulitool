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
    @click="code ? (result = runJs(code)) : tips(1)"
    class="child mdui-btn mdui-btn-dense mdui-btn-raised mdui-ripple"
    mdui-tooltip="{content: '浏览器环境运行JS'}"
  >
    运行
  </button>
  <button
    type="button"
    @click="code ? code : tips(1)"
    class="child mdui-btn mdui-btn-dense mdui-btn-raised mdui-ripple"
    mdui-tooltip="{content: '加密JavaScript代码并压缩'}"
  >
    混淆
  </button>
  <button
    type="button"
    @click="code ? (code = formatJs(code)) : tips(1)"
    class="child mdui-btn mdui-btn-dense mdui-color-theme-accent mdui-btn-raised mdui-ripple"
  >
    格式化
  </button>
  <button
    type="button"
    @click="code ? (code = zipJs(code)) : tips(1)"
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
  <div class="mdui-card">
    <div class="mdui-card-header mdui-row">
      <div class="mdui-card-header-title">
        <h4>Output</h4>
      </div>
    </div>
    <div class="mdui-card-content">
      <span v-html="result"></span>
    </div>
  </div>
  <iframe v-show="false"></iframe>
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
