<template>
  <div style="display: flex; flex-direction: column; gap: 12px;">
    <mdui-radio-group :value="type" @change="type = ($event.target as HTMLInputElement).value as 'be' | 'je'">
      <mdui-radio value="be">BE版</mdui-radio>
      <mdui-radio value="je">JAVA版</mdui-radio>
    </mdui-radio-group>
    <mdui-text-field
      label="域名/IP"
      icon="computer"
      :value="ip"
      maxlength="30"
      @input="ip = ($event.target as HTMLInputElement).value"
    ></mdui-text-field>
    <mdui-text-field
      label="端口"
      icon="bug_report"
      :value="port"
      maxlength="6"
      @input="port = ($event.target as HTMLInputElement).value"
    ></mdui-text-field>
    <mdui-button full-width variant="filled" @click="ip ? load() : tipError(TIP_MISSING_PARAM)">点击查询</mdui-button>
    <mdui-card v-if="data" style="width: 100%; padding: 16px;">
      <h4 style="margin: 0 0 8px;">查询结果</h4>
      <div v-if="data.online">
        <span><strong>状态：</strong><span style="color: green;">在线</span><br></span>
        <span><strong>域名/IP：</strong>{{ ip }}</span>
        <span><strong>端口：</strong>{{ port || '默认' }}<br></span>
        <span><strong>提示信息：</strong>{{ data.motd }}<br></span>
        <span><strong>游戏版本：</strong>{{ data.version }}<br></span>
        <span><strong>在线人数：</strong>{{ data.players_online }} / {{ data.players_max }}</span>
      </div>
    </mdui-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { getMcmotd, type MotdData } from '@/api'
import { useAsyncTask } from '@/composables/useAsyncTask'
import { TIP_MISSING_PARAM, tipError, tips } from '@/utils/browser'

const { run } = useAsyncTask()
const data = ref<MotdData | null>(null)
const load = async () => {
  const res = await run(() =>
    getMcmotd({
      host: ip.value,
      port: port.value ? port.value : type.value === 'be' ? 19132 : 25565,
      type: type.value,
    }),
  )
  if (!res) return
  if (res.online) {
    data.value = res
    tips('服务器在线')
  } else {
    data.value = null
    tipError('服务器离线！')
  }
}
const type = ref('be'),
  ip = ref(''),
  port = ref()
</script>
