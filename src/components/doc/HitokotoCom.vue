<template>
  <div class="mdui-text-center mdui-center">
    <div class="mdui-text-valign" v-if="data">
      <h2>
        <strong>{{ data.msg }}</strong>
      </h2>
      <h4 v-if="data.from && data.from !== ' '" class="mdui-text-right">——{{ data.from }}</h4>
      <h4 class="mdui-text-right">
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
import { ref } from 'vue'
import { tips } from '@/function'
import { getHitokoto, type HitokotoData } from '@/http'

const data = ref<HitokotoData | null>(null)
const load = () =>
  getHitokoto()
    .then((res) => (data.value = res))
    .catch((err) => tips(`错误：${err}`, 'red'))
load()
</script>
