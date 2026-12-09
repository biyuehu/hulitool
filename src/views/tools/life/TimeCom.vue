<template>
  <CodecPanel
    before-label="时间戳"
    after-label="时间"
    encode-text="转时间"
    decode-text="转时间戳"
    decode-tooltip="时间戳是一个时间点的数字表示，它以Unix纪元时间（1970年1月1日 0点0分0秒）到当前时间的总秒数来表示"
    :rows="5"
    :initial-before="String(Math.round(Date.now() / 1000))"
    :encode="formatTimestamp"
    :decode="parseTimestamp"
  />
</template>

<script setup lang="ts">
import CodecPanel from '@/components/CodecPanel.vue'
import { formatTimestamp, parseTimestamp } from '@/core/time'
</script>
