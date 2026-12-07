<template>
  <div style="display: flex; flex-direction: column; gap: 12px;">
    <mdui-text-field
      label="时间戳"
      rows="5"
      :value="String(msg_before)"
      @input="msg_before = Number(($event.target as HTMLInputElement).value)"
    ></mdui-text-field>
    <div>
      <mdui-button variant="filled" class="child" @click="msg_after = encodeTime(msg_before)">转时间</mdui-button>
      <mdui-tooltip
        content="时间戳是一个时间点的数字表示,它以Unix纪元时间(1970年1月1日 0点0分0秒)到当前时间的总秒数来表示"
      >
        <mdui-button variant="elevated" class="child" @click="msg_before = decodeTime(msg_after)">转时间戳</mdui-button>
      </mdui-tooltip>
    </div>
    <mdui-text-field
      label="时间"
      rows="5"
      :value="msg_after"
      @input="msg_after = ($event.target as HTMLInputElement).value"
    ></mdui-text-field>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const encodeTime = (timestamp: string | number): string => {
  const date = new Date(Number(timestamp) * (String(timestamp).length === 10 ? 1000 : 1))
  const Y = `${date.getFullYear()}-`
  const M = `${date.getMonth() + 1 < 10 ? `0${date.getMonth() + 1}` : date.getMonth() + 1}-`
  const D = `${date.getDate() < 10 ? `0${date.getDate()}` : date.getDate()} `
  const h = `${date.getHours() < 10 ? `0${date.getHours()}` : date.getHours()}:`
  const m = `${date.getMinutes() < 10 ? `0${date.getMinutes()}` : date.getMinutes()}:`
  const s = date.getSeconds() < 10 ? `0${date.getSeconds()}` : date.getSeconds()
  return Y + M + D + h + m + s
}

const decodeTime = (timeStr: string): number => Math.floor(new Date(timeStr).getTime() / 1000)

const msg_before = ref(Math.round((new Date() as unknown as number) / 1000)),
  msg_after = ref('')
</script>
