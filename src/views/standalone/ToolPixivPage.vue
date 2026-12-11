<template>
  <div id="body">
    <mdui-linear-progress
      v-show="progress"
      style="position: fixed; top: 0; left: 0; right: 0; z-index: 2000;"
    ></mdui-linear-progress>
    <div style="position: fixed; top: 12px; left: 16px; z-index: 1000;">
      <mdui-button-icon
        icon="arrow_back"
        title="返回"
        style="color: white; background-color: rgba(0, 0, 0, 0.36); backdrop-filter: blur(8px); border-radius: 999px;"
        @click="goBack"
      ></mdui-button-icon>
    </div>

    <div style="position: fixed; top: 8px; right: 16px; display: flex; gap: 4px; z-index: 1000; color: white;">
      <mdui-tooltip content="Help">
        <mdui-button-icon
          icon="live_help"
          @click="alert({ headline: '提示', description: `使用 '|' 间隔符可进行多个TAG查询\n如：少女|白丝|长发` })"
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
          style="flex: 1; opacity: 0.8;"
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
      Made with ❤ by
      <a target="_blank" style="color: white; text-decoration: none;" :href="githubProfile">{{ author }}</a>
    </div>
  </div>
</template>

<script setup lang="ts">
import { alert } from 'mdui/functions/alert.js'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { getSeximg, type SeximgItem } from '@/api'
import { useAsyncTask } from '@/composables/useAsyncTask'
import { APP_INFO, SITE_URLS } from '@/constant'

const { author } = APP_INFO
const { githubProfile } = SITE_URLS

const router = useRouter()
const goBack = (): void => {
  if (window.history.length > 1) router.back()
  else router.push('/')
}

const { loading: progress, run } = useAsyncTask()
const keyword = ref<string>(''),
  searchError = ref<boolean>(false),
  resultData = ref<SeximgItem[]>([])

const getImgsData = async () => {
  searchError.value = false
  const res = await run(() => getSeximg({ r18: 2, tag: keyword.value }))
  if (!res) return
  if (res.length > 0 && res[0].pid !== null) resultData.value.push(res[0])
  else searchError.value = true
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
  font-weight: 100;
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
  overflow: visible;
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
