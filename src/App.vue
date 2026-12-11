<template>
  <div v-if="denpendPage">
    <router-view />
  </div>
  <mdui-layout
    v-show="!denpendPage"
    :style="`--background-image: url(${settings.background ? settings.background : '/background.png'}); height: 100dvh;`"
    class="bg"
  >
    <HeaderCom @open-settings="settingsOpen = true" />
    <mdui-layout-main class="layout-main">
      <router-view v-if="!denpendPage" />
    </mdui-layout-main>
    <SettingsCom v-model:open="settingsOpen" />
  </mdui-layout>
</template>

<style scoped>
.bg:before {
  background-image: var(--background-image);
}

.layout-main {
  height: 100%;
  min-height: 0;
  overflow-y: auto;
  box-sizing: border-box;
}
</style>

<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import HeaderCom from '@/components/HeaderCom.vue'
import SettingsCom from '@/components/SettingsCom.vue'
import { useMainStore } from '@/store'
import { setThemeLayout } from '@/utils/browser'

const route = useRoute()
const denpendPage = computed(() => Boolean(route.meta.page))
const settingsOpen = ref(false)
const { settings } = storeToRefs(useMainStore())
onMounted(() => setThemeLayout(settings.value.theme.layout))
</script>
