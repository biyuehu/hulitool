<template>
  <div class="mdui-text-center mdui-center">
    <div class="mdui-text-valign" v-if="data">
      <h2>
        <strong>{{ data.msg }}</strong>
      </h2>
      <h4 v-if="data.from && data.from !== ' '" class="mdui-text-right mdui-text-color-{{ dataOther.color }}">
        ——{{ data.from }}
      </h4>
      <h4 class="mdui-text-right mdui-text-color-">
        <small>类型:{{ data.type }}</small>
      </h4>
    </div>
    <button
      type="button"
      @click="load()"
      class="mdui-btn mdui-btn-raised mdui-btn-dense mdui-color-theme-accent mdui-ripple"
    >
      再来一句
    </button>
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
