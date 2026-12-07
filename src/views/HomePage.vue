<template>
  <div id="main">
    <img v-for="item in data.bandage" :key="item[1]" :src="item[0]" :alt="item[1]">

    <h4>欢迎来到<strong style="color: aquamarine;">HULITOOL*工具箱</strong></h4>

    <div style="display: flex; flex-direction: column; align-items: center; gap: 10px;">
      <mdui-button variant="elevated" icon="attach_money" @click="sponsorOpen = true">打赏一下</mdui-button>
      <mdui-button variant="elevated" icon="info_outline" @click="router.push('/about')">关于项目</mdui-button>
    </div>

    <mdui-dialog :open="sponsorOpen" headline="Sponsor" close-on-overlay-click @close="sponsorOpen = false">
      <mdui-tooltip content="点击复制">
        <mdui-button variant="text" @click="copyContent(proxy!, data.btc)">BTC地址: {{ data.btc }}</mdui-button>
      </mdui-tooltip>
      <mdui-button slot="action" variant="tonal" @click="sponsorOpen = false">OK</mdui-button>
    </mdui-dialog>
  </div>
</template>

<script setup lang="ts">
import { type ComponentInternalInstance, getCurrentInstance, ref } from 'vue'
import { useRouter } from 'vue-router'
import { copyContent } from '@/function'

const router = useRouter()
const sponsorOpen = ref(false)

import data from '@/json/AboutData.json'

const { proxy } = getCurrentInstance() as ComponentInternalInstance
</script>

<style scoped>
img {
  margin-right: 5px;
}
</style>
