<template>
  <div>
    <div class="mdui-textfield mdui-textfield-not-empty">
      <label class="mdui-textfield-label">转义前</label>
      <textarea v-model="msg_before" rows="10" class="mdui-textfield-input"></textarea>
    </div>

    <button
      type="button"
      @click="msg_after = encodeHtml(msg_before)"
      class="child mdui-btn mdui-btn-dense mdui-color-theme-accent mdui-btn-raised mdui-ripple"
    >
      转义
    </button>
    <button
      type="button"
      @click="msg_before = decodeHtml(msg_after)"
      class="child mdui-btn mdui-btn-dense mdui-btn-raised mdui-ripple"
    >
      去转义
    </button>

    <div class="mdui-textfield mdui-textfield-not-empty">
      <label class="mdui-textfield-label">转义后</label>
      <textarea v-model="msg_after" rows="10" class="mdui-textfield-input"></textarea>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const replaceByMap = (code: string, map: Record<string, string>, pattern: RegExp): string =>
  code.length === 0 ? '' : code.replace(pattern, (m) => map[m])
const encodeHtml = (code: string): string =>
  replaceByMap(
    code,
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', ' ': '&nbsp;', "'": '&#39;', '"': '&quot;' },
    /[&<> '"]/g,
  )
const decodeHtml = (code: string): string =>
  replaceByMap(
    code,
    { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&nbsp;': ' ', '&#39;': "'", '&quot;': '"' },
    /&(amp|lt|gt|nbsp|#39|quot);/g,
  )

const msg_before = ref('<body><a href="https://链接地址.com">点我跳转</a></body>'),
  msg_after = ref('')
</script>
