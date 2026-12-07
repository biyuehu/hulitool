<!--
 * @Author: Biyuehu biyuehuya@gmail.com
 * @Blog: https://hotaru.icu
 * @Date: 2023-06-26 18:48:43
-->
<template>
  <div v-if="denpendPage">
    <router-view />
  </div>
  <mdui-layout
    v-else
    :style="`--background-image: url(${settings.background ? settings.background : '/background.png'}); min-height: 100vh;`"
    class="bg"
  >
    <HeaderCom />
    <mdui-layout-main class="mdui-prose">
      <router-view />
    </mdui-layout-main>
    <SettingsCom />
  </mdui-layout>
</template>

<style scoped>
.bg:before {
  background-image: var(--background-image);
}
</style>

<script setup lang="ts">
import { storeToRefs } from 'pinia'
import {
  type ComponentInternalInstance,
  type ComponentPublicInstance,
  getCurrentInstance,
  onMounted,
  provide,
  ref,
  watch,
} from 'vue'
import { useRoute } from 'vue-router'
import HeaderCom from '@/components/HeaderCom.vue'
import SettingsCom from '@/components/SettingsCom.vue'
import { setThemeLayout } from '@/function'

import { useMainStore } from '@/store'

const router = useRoute()
const denpendPage = ref<boolean>(false)
watch(
  router,
  () => {
    if (router.meta.page) denpendPage.value = true
  },
  { deep: true },
)

const { proxy } = <ComponentInternalInstance>getCurrentInstance()

/* 加载用户设置 */
const mainStore = useMainStore()
const { settings } = storeToRefs(mainStore)
onMounted(() =>
  setThemeLayout((<ComponentPublicInstance>proxy).$el.offsetParent.classList, settings.value.theme.layout),
)
provide('settings', settings)
provide('mainStore', mainStore)
provide('settingsMethod', {
  setThemeLayout: () =>
    setThemeLayout(
      (<ComponentPublicInstance>proxy).$el.offsetParent.classList,
      settings.value.theme
        .layout /* === 'light' ? settings.value.theme.primary.toLowerCase().replace(' ', '') : settings.value.theme.layout */,
    ),
})
</script>
