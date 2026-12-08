<template>
  <CodecPanel
    before-label="编码前"
    after-label="编码后"
    encode-text="编码"
    decode-text="解码"
    :rows="8"
    initial-before="https://tool.hotaru.icu/#/doc/lock_html?mdui-dialog"
    :encode="encodeURIComponent"
    :decode="decodeURIComponent"
  />
</template>

<script setup lang="ts">
import CodecPanel from '@/components/CodecPanel.vue'
</script>
