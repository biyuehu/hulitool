<template>
  <CodecPanel
    before-label="时间戳"
    after-label="时间"
    encode-text="转时间"
    decode-text="转时间戳"
    decode-tooltip="时间戳是一个时间点的数字表示，它以Unix纪元时间（1970年1月1日 0点0分0秒）到当前时间的总秒数来表示"
    :rows="5"
    :initial-before="String(Math.round(Date.now() / 1000))"
    :encode="encodeTime"
    :decode="decodeTime"
  />
</template>

<script setup lang="ts">
import CodecPanel from '@/components/CodecPanel.vue'

const pad = (n: number): string => (n < 10 ? `0${n}` : String(n))

const encodeTime = (timestamp: string): string => {
  const date = new Date(Number(timestamp) * (timestamp.length === 10 ? 1000 : 1))
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

const decodeTime = (timeStr: string): string => String(Math.floor(new Date(timeStr).getTime() / 1000))
</script>
