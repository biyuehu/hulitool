<template>
  <div class="mdui-text-center mdui-center">
    <button
      type="button"
      @click="load()"
      class="mdui-btn mdui-btn-raised mdui-btn-dense mdui-color-theme-accent mdui-ripple"
      mdui-tooltip="{content: '首冲伤身哦~'}"
    >
      再来一张
    </button>
    <br>
    <div class="mdui-text-valign" v-if="data.length > 0">
      <strong>
        <div class="mdui-text-color-blue">画师:{{ data[0].author }} 画师ID:{{ data[0].uid }}</div>
        <div class="mdui-text-color-green">PID:{{ data[0].pid }} 标题:{{ data[0].title }}</div>
        <div class="mdui-text-color-orange">标签:<span v-for="tag of data[0].tags" :key="tag">{{ tag }}、</span></div>
      </strong>
      <a target="_blank" :href="data[0].url">
        <img style="max-width: 95%; max-height: 590px;" class="mdui-center" :src="data[0].url">
        <img style="max-width: 95%; max-height: 590px;" class="mdui-center" :src="data[0].url" alt="随机图片">
      </a>
      <h4 class="mdui-text-color-theme-accent">演示图片均为非R18!!!</h4>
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
