<template>
  <div>
    <div class="mdui-textfield mdui-textfield-not-empty">
      <label class="mdui-textfield-label">时间戳</label>
      <textarea v-model="msg_before" rows="5" class="mdui-textfield-input"></textarea>
    </div>

    <button
      type="button"
      @click="msg_after = encodeTime(msg_before)"
      class="child mdui-btn mdui-btn-dense mdui-color-theme-accent mdui-btn-raised mdui-ripple"
    >
      转时间
    </button>
    <button
      type="button"
      @click="msg_before = decodeTime(msg_after)"
      class="child mdui-btn mdui-btn-dense mdui-btn-raised mdui-ripple"
      mdui-tooltip="{content: '时间戳是一个时间点的数字表示,它以Unix纪元时间(1970年1月1日 0点0分0秒)到当前时间的总秒数来表示'}"
    >
      转时间戳
    </button>

    <div class="mdui-textfield mdui-textfield-not-empty">
      <label class="mdui-textfield-label">时间</label>
      <textarea v-model="msg_after" rows="5" class="mdui-textfield-input"></textarea>
    </div>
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
