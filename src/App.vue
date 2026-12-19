<template>
  <div v-if="denpendPage">
    <router-view />
  </div>
  <mdui-layout v-show="!denpendPage" :style="`--background-image: url(${backgroundUrl}); height: 100dvh;`" class="bg">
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
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import HeaderCom from '@/components/HeaderCom.vue'
import SettingsCom from '@/components/SettingsCom.vue'
import { resolveBackgroundUrl, resolveThemePalette } from '@/core/theme'
import { useMainStore } from '@/store'
import { setThemeLayout, setThemePalette } from '@/utils/browser'

const route = useRoute()
const denpendPage = computed(() => Boolean(route.meta.page))
const settingsOpen = ref(false)
const { settings } = storeToRefs(useMainStore())
const activePalette = computed(() => resolveThemePalette(settings.value.theme.palette))
const backgroundUrl = computed(() => resolveBackgroundUrl(settings.value.background, activePalette.value.id))

onMounted(() => {
  setThemeLayout(settings.value.theme.layout)
  setThemePalette(activePalette.value.id)
})
watch(
  () => activePalette.value.id,
  (palette) => setThemePalette(palette),
)
</script>
