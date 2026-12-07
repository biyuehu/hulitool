<template>
  <div style="text-align: center;">
    <div v-if="data" style="margin-bottom: 16px;">
      <h2>
        <strong>{{ data.msg }}</strong>
      </h2>
      <h4 v-if="data.from && data.from !== ' '" style="text-align: right;">——{{ data.from }}</h4>
      <h4 style="text-align: right;">
        <small>类型:{{ data.type }}</small>
      </h4>
    </div>
    <mdui-button variant="filled" @click="load()">再来一句</mdui-button>
  </div>
</template>

<script setup lang="ts">
import { inject, ref } from 'vue'
import { tips } from '@/function'
import { getHitokoto, type HitokotoData } from '@/http'

const setProgress = inject<(v: boolean) => void>('setProgress', () => {})
const data = ref<HitokotoData | null>(null)
const load = () => {
  setProgress(true)
  getHitokoto()
    .then((res) => (data.value = res))
    .catch((err) => tips(`错误：${err}`, 'red'))
    .finally(() => setProgress(false))
}
load()
</script>
