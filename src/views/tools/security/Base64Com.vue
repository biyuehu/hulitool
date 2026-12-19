<template>
  <CodecPanel
    before-label="编码前"
    after-label="编码后"
    encode-text="编码"
    decode-text="解码"
    :rows="8"
    :initial-before="initialBefore"
    :encode="Base64.encode"
    :decode="Base64.decode"
  />
</template>

<script setup lang="ts">
import { Base64 } from 'js-base64'
import CodecPanel from '@/components/CodecPanel.vue'

const initialBefore = `Si mundus vos odit, scitote quia me priorem vobis odio habuit.`
</script>
