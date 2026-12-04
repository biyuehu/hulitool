<template>
  <div>
    <div>
      <label class="mdui-radio" style="margin-right: 5px;">
        <input type="radio" v-model="type" value="be" name="type">
        <i class="mdui-radio-icon"></i>
        BE版
      </label>
      <label class="mdui-radio">
        <input type="radio" v-model="type" value="je" name="type">
        <i class="mdui-radio-icon"></i>
        JAVA版
      </label>
    </div>
    <div class="mdui-textfield">
      <i class="mdui-icon material-icons mdui-text-color-lime-a700">computer</i>
      <label class="mdui-textfield-label">域名/IP</label>
      <input class="mdui-textfield-input" v-model="ip" maxlength="30" type="text">
    </div>
    <div class="mdui-textfield">
      <i class="mdui-icon material-icons mdui-text-color-lime-a700">bug_report</i>
      <label class="mdui-textfield-label">端口</label>
      <input class="mdui-textfield-input" v-model="port" maxlength="6" type="text">
    </div>
    <div class="mdui-row-xs-1">
      <div class="mdui-col">
        <button
          type="button"
          @click="ip ? load() : tips(1)"
          class="mdui-btn mdui-btn-block mdui-btn-dense mdui-color-theme-accent mdui-ripple"
        >
          点击查询
        </button>
      </div>
    </div>
    <br>
    <div v-if="data" class="mdui-card mdui-hoverable">
      <div class="mdui-card-header mdui-row">
        <div class="mdui-card-header-title">
          <h4>查询结果</h4>
        </div>
      </div>
      <div class="mdui-card-content">
        <div v-if="data.online">
          {{ tips('服务器在线', 'lightgreen') }}
          <span><strong>状态:</strong><span class="mdui-text-color-green">在线</span><br></span>
          <span><strong>域名/IP:</strong>{{ ip }}</span>
          <span><strong>端口:</strong>{{ port || '默认' }}<br></span>
          <span><strong>提示信息:</strong>{{ data.motd }}<br></span>
          <span><strong>游戏版本:</strong>{{ data.version }}<br></span>
          <span><strong>在线人数:</strong>{{ data.players_online }} / {{ data.players_max }}</span>
        </div>
        <div v-else>
          {{ (tips('服务器离线!', 'red'), (data = null)) }}
          状态:<span class="mdui-text-color-red">离线</span><br>
          <strong>域名/IP:</strong>{{ ip }}
          <strong>端口:</strong>{{ port }}
        </div>
      </div>
      <br>
      <div class="mdui-card-header-subtitle"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { inject, ref } from 'vue'
import { tips } from '@/function'
import { getMcmotd, type MotdData } from '@/http'

const setProgress = inject<(v: boolean) => void>('setProgress', () => {})
const data = ref<MotdData | null>(null)
const load = () => {
  setProgress(true)
  getMcmotd({ host: ip.value, port: port.value ? port.value : type.value === 'be' ? 19132 : 25565, type: type.value })
    .then((res) => (data.value = res))
    .catch((err) => tips(`错误：${err}`, 'red'))
    .finally(() => setProgress(false))
}
const type = ref('be'),
  ip = ref(''),
  port = ref()
</script>
