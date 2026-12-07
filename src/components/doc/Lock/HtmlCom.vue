<template>
  <div style="display: flex; flex-direction: column; gap: 12px;">
    <mdui-text-field
      label="转义前"
      rows="8"
      :value="msg_before"
      @input="msg_before = ($event.target as HTMLInputElement).value"
    ></mdui-text-field>
    <div>
      <mdui-button variant="filled" class="child" @click="msg_after = encodeHtml(msg_before)">转义</mdui-button>
      <mdui-button variant="elevated" class="child" @click="msg_before = decodeHtml(msg_after)">去转义</mdui-button>
    </div>
    <mdui-text-field
      label="转义后"
      rows="8"
      :value="msg_after"
      @input="msg_after = ($event.target as HTMLInputElement).value"
    ></mdui-text-field>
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
