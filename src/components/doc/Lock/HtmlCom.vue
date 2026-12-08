<template>
  <CodecPanel
    before-label="转义前"
    after-label="转义后"
    encode-text="转义"
    decode-text="去转义"
    :rows="8"
    initial-before='<body><a href="https://链接地址.com">点我跳转</a></body>'
    :encode="encodeHtml"
    :decode="decodeHtml"
  />
</template>

<script setup lang="ts">
import CodecPanel from '@/components/CodecPanel.vue'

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
</script>
