<template>
  <CodecPanel
    before-label="转义前"
    after-label="转义后"
    encode-text="转义"
    decode-text="去转义"
    :rows="8"
    initial-before='<body><a href="https://example.com">点我跳转</a></body>'
    :encode="encodeHtml"
    :decode="decodeHtml"
  />
</template>

<script setup lang="ts">
import CodecPanel from '@/components/CodecPanel.vue'
import { decodeHtml, encodeHtml } from '@/core/codec'
</script>
