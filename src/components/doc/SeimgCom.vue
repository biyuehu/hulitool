<template>
  <div style="text-align: center;">
    <mdui-tooltip content="首冲伤身哦~">
      <mdui-button variant="filled" @click="load()">再来一张</mdui-button>
    </mdui-tooltip>
    <br>
    <div v-if="data.length > 0" style="margin-top: 12px;">
      <strong>
        <div style="color: #2196f3;">画师：{{ data[0].author }} 画师ID：{{ data[0].uid }}</div>
        <div style="color: #4caf50;">PID：{{ data[0].pid }} 标题：{{ data[0].title }}</div>
        <div style="color: #ff9800;">标签：<span v-for="tag of data[0].tags" :key="tag">{{ tag }}、</span></div>
      </strong>
      <a target="_blank" :href="data[0].url">
        <img
          style="max-width: 95%; max-height: 590px; display: block; margin: 8px auto;"
          :src="data[0].url"
          alt="随机图片"
        >
      </a>
      <h4>演示图片均为非R18!!!</h4>
    </div>
  </div>
</template>

<script setup lang="ts">
import { inject, ref } from 'vue'
import { tips } from '@/function'
import { getSeimg, type SeimgData } from '@/http'

const setProgress = inject<(v: boolean) => void>('setProgress', () => {})
const data = ref<SeimgData>([])
const load = () => {
  setProgress(true)
  getSeimg({})
    .then((res) => (data.value = res))
    .catch((err) => tips(`错误：${err}`, 'red'))
    .finally(() => setProgress(false))
}
load()
</script>
