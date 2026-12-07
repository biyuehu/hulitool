<template>
  <div style="display: flex; flex-direction: column; gap: 12px;">
    <mdui-text-field
      label="游戏ID"
      icon="account_circle"
      :value="name"
      maxlength="30"
      @input="name = ($event.target as HTMLInputElement).value"
    ></mdui-text-field>
    <mdui-button full-width variant="filled" @click="name ? load() : tips(1)">让我查查！</mdui-button>
    <mdui-card v-if="data" style="width: 100%; padding: 16px;">
      <h4 style="margin: 0 0 8px;">查询结果</h4>
      <div>
        <span>皮肤: <img :src="data.skin" alt="Minecraft 皮肤"><br></span>
        <span>
          披风:
          <span v-if="data.cape"><img :src="data.cape" alt="Minecraft 披风"></span>
          <span v-else>无</span><br>
        </span>
      </div>
    </mdui-card>
  </div>
</template>

<script setup lang="ts">
import { inject, ref } from 'vue'
import { tips } from '@/function'
import { getMcskin, type McskinData } from '@/http'

const setProgress = inject<(v: boolean) => void>('setProgress', () => {})
const data = ref<McskinData | null>(null)
const name = ref('')
const load = () => {
  setProgress(true)
  getMcskin({ name: name.value })
    .then((res) => (data.value = res))
    .catch((err) => tips(`错误：${err}`, 'red'))
    .finally(() => setProgress(false))
}
</script>
