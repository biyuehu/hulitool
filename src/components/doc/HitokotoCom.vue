<template>
  <div style="text-align: center;">
    <div v-if="data" style="margin-bottom: 16px;">
      <h2>
        <strong>{{ data.msg }}</strong>
      </h2>
      <h4 v-if="getHitokotoSource(data)" style="text-align: right;">
        {{ getHitokotoSource(data) }}
      </h4>
      <h4 style="text-align: right;">
        <small>类型：{{ HITOKOTO_TYPE_MAP[String(data.type)] ?? data.type }}</small>
      </h4>
    </div>
    <mdui-button variant="filled" @click="load()">再来一句</mdui-button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useAsyncTask } from '@/composables/useAsyncTask'
import { getHitokoto, type HitokotoData } from '@/http'

const getHitokotoSource = (hitokoto: HitokotoData): string => {
  const source = [hitokoto.fromWho?.trim(), hitokoto.from?.trim() ? `「${hitokoto.from.trim()}」` : null]
    .filter(Boolean)
    .join('')
  return source ? ` ——${source}` : ''
}

const HITOKOTO_TYPE_MAP: Record<string, string> = {
  1: '动漫',
  2: '游戏',
  3: '文学',
  4: '哲学',
  5: '歌词',
  6: '诗词',
  7: '网络',
  8: '名句',
  9: '影视',
  10: '其它',
}

const { run } = useAsyncTask()
const data = ref<HitokotoData | null>(null)
const load = async () => {
  const res = await run(getHitokoto)
  if (res) data.value = res
}
load()
</script>
