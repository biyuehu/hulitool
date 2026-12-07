<template>
  <div id="body">
    <mdui-linear-progress
      v-show="progress"
      style="position: fixed; top: 0; left: 0; right: 0; z-index: 2000;"
    ></mdui-linear-progress>
    <div style="position: fixed; top: 8px; right: 16px; display: flex; gap: 4px; z-index: 1000; color: white;">
      <mdui-tooltip content="Help">
        <mdui-button-icon
          icon="live_help"
          @click="alert({ headline: '提示', description: `使用 '|' 间隔符可进行多个TAG查询\n如: 少女|白丝|长发` })"
        ></mdui-button-icon>
      </mdui-tooltip>
      <mdui-tooltip content="BGImage">
        <mdui-button-icon
          icon="image"
          href="https://pic.imgdb.cn/item/63facaf0f144a0100780a66f.png"
          target="_blank"
        ></mdui-button-icon>
      </mdui-tooltip>
      <mdui-tooltip content="Home">
        <mdui-button-icon icon="home" href="/"></mdui-button-icon>
      </mdui-tooltip>
    </div>

    <div style="padding-top: 20vh; max-width: 720px; margin: 0 auto; padding-left: 16px; padding-right: 16px;">
      <div class="app-title" style="font-size: 3rem; text-align: center; color: white;">Pixiv Search</div>
      <div style="margin-top: 32px; display: flex; align-items: center; gap: 8px;">
        <mdui-text-field
          style="flex: 1;"
          label="Search Pixiv images"
          :value="keyword"
          @input="keyword = ($event.target as HTMLInputElement).value"
          @blur="keyword && getImgsData()"
          @keyup.enter="keyword && getImgsData()"
          clearable
        ></mdui-text-field>
        <mdui-button variant="filled" @click="keyword && getImgsData()">Search</mdui-button>
      </div>
      <div v-if="searchError" style="color: #ff8a80; margin-top: 8px; text-shadow: 1px 1px 2px #000;">
        Cannot find in need
      </div>
      <div v-show="resultData.length > 0" style="margin-top: 32px;">
        <div
          style="display: flex; justify-content: space-between; align-items: center; color: white; margin-bottom: 12px;"
        >
          <h3 class="app-title" style="margin: 0;">result</h3>
          <mdui-button variant="text" style="color: white;" @click="resultData = []">Clear</mdui-button>
        </div>
        <div style="display: flex; flex-direction: column; gap: 12px;">
          <mdui-card
            v-for="item in resultData"
            :key="item.url"
            style="width: 100%; padding: 16px; background-color: rgba(255, 255, 255, 0.9); display: flex; gap: 16px; align-items: center; flex-wrap: wrap;"
          >
            <a target="_blank" :href="item.url">
              <img :style="{ 'max-height': '300px', width: item.width }" :src="item.url" alt="Pixiv 插画">
            </a>
            <div>
              <div>PID: {{ item.pid }}</div>
              <div>Title: {{ item.title }}</div>
              <div>Author: {{ item.author }}</div>
              <div>R18: {{ item.r18 ? 'Yes' : 'No' }}</div>
            </div>
          </mdui-card>
        </div>
      </div>
    </div>
    <div
      id="footer"
      style="padding-bottom: 8px; color: rgba(255, 255, 255, 0.7); text-align: center; font-size: 0.75rem;"
    >
      Made with 🦊 by
      <a target="_blank" style="color: white; text-decoration: none;" href="https://github.com/biyuehu">Himeno</a>
    </div>
  </div>
</template>

<script setup lang="ts">
import { alert } from 'mdui/functions/alert.js'
import { snackbar } from 'mdui/functions/snackbar.js'
import { ref } from 'vue'
import { getSeimg, type SeimgItem } from '@/http'

const keyword = ref<string>(''),
  progress = ref<boolean>(false),
  searchError = ref<boolean>(false),
  resultData = ref<SeimgItem[]>([])

const getImgsData = () => {
  progress.value = true
  searchError.value = false
  getSeimg({ r18: 2, tag: keyword.value })
    .then((res) => {
      if (res.length > 0 && res[0].pid !== null) resultData.value.push(res[0])
      else searchError.value = true
      progress.value = false
    })
    .catch((err) => {
      snackbar({ message: `Error: ${err}`, action: 'Retry' })
      progress.value = false
    })
}
</script>

<style scoped>
#body {
  width: 100%;
  height: 100%;
  background-color: transparent;
}

#body::-webkit-scrollbar,
#body::-webkit-scrollbar-track-piece {
  background: #fafafa;
}

#body::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

#body::-webkit-scrollbar-thumb {
  background: rgba(0, 0, 0, 0.2);
}

#body::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 0, 0, 0.25);
}

#body::-webkit-scrollbar-thumb:active {
  background: rgba(0, 0, 0, 0.3);
}

#body:before {
  content: "";
  z-index: -1;
  position: fixed;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  background: url(https://pic.imgdb.cn/item/63facaf0f144a0100780a66f.png) no-repeat fixed;
  background-position: 13% 43%;
  background-size: cover;
  filter: brightness(0.8);
}

input:disabled {
  cursor: wait;
}

#footer {
  position: fixed;
  bottom: 0;
  width: 100%;
  z-index: -1;
}

.app-title {
  font-weight: 100 !important;
  text-shadow: 2px 2px 4px #000;
}

.mdui-textfield-input {
  border-bottom: 1px solid rgba(255, 255, 255, 0.42);
}

.mdui-textfield-input:not([disabled]):hover {
  cursor: text;
  border-bottom: 1px solid rgba(255, 255, 255, 0.87);
  -webkit-box-shadow: 0 1px 0 0 rgba(255, 255, 255, 0.87);
  box-shadow: 0 1px 0 0 rgba(255, 255, 255, 0.87);
}

.copy-td {
  overflow: hidden;
}

.copy-magnet {
  overflow: visible !important;
}

.copy-magnet::after {
  content: "";
  display: block;
  position: absolute;
  left: -100px;
  top: -100px;
  right: -100px;
  bottom: -100px;
}
</style>
