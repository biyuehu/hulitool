<template>
  <div style="display: flex; flex-direction: column; gap: 12px;">
    <mdui-text-field
      label="游戏ID"
      icon="account_circle"
      :value="name"
      maxlength="30"
      @input="name = ($event.target as HTMLInputElement).value"
    ></mdui-text-field>
    <mdui-button full-width variant="filled" @click="name ? load() : tipError(TIP_MISSING_PARAM)"
      >让我查查！</mdui-button
    >
    <mdui-card v-if="data" style="width: 100%; padding: 16px;">
      <h4 style="margin: 0 0 8px;">查询结果</h4>
      <div>
        <span>皮肤：<img :src="data.skin" alt="Minecraft 皮肤"><br></span>
        <span>
          披风：
          <span v-if="data.cape"><img :src="data.cape" alt="Minecraft 披风"></span>
          <span v-else>无</span><br>
        </span>
      </div>
    </mdui-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { getMcskin, type McskinData } from '@/api'
import { useAsyncTask } from '@/composables/useAsyncTask'
import { TIP_MISSING_PARAM, tipError } from '@/utils/browser'

const { run } = useAsyncTask()
const data = ref<McskinData | null>(null)
const name = ref('')
const load = async () => {
  const res = await run(() => getMcskin({ name: name.value }))
  if (res) data.value = res
}
</script>
