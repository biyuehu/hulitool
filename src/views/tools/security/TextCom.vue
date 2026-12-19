<template>
  <CodecPanel
    before-label="转义前"
    after-label="转义后"
    encode-text="转义"
    decode-text="去转义"
    :rows="8"
    :initial-before="initialBefore"
    :encode="encodeText"
    :decode="decodeText"
  />
</template>

<script setup lang="ts">
import CodecPanel from '@/components/CodecPanel.vue'
import { decodeText, encodeText } from '@/core/codec'

const initialBefore = `{
  path: 'text',
  component: () => import('@/views/tools/security/TextCom.vue'),
  meta: { name: '文本转义', descr: '经典的反斜杠' },
}`
</script>
