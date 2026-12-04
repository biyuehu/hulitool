<!--
 * @Author: Biyuehu biyuehuya@gmail.com
 * @Blog: https://hotaru.icu
 * @Date: 2023-06-26 18:48:43
-->
<template>
  <div v-if="denpendPage">
    <router-view />
  </div>
  <div
    v-else
    :style="`--background-image: url(${
      settings.background ? settings.background : '/background.png'
    });`"
    :class="`bg mdui-theme-primary-${settings.theme.primary} mdui-theme-accent-${settings.theme.accent} `"
  >
    <HeaderCom />
    <div class="mdui-typo">
      <router-view />
    </div>
    <SettingsCom />
  </div>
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
import { App, type docType } from '@/function'

import DocData from '@/json/DocData.json'
import { useMainStore } from '@/store'

const router = useRoute()
const denpendPage = ref<boolean>(false)
watch(
  router,
  () => {
    const Doc = App.getDoc(<docType[]>DocData, <string>router.params.pageType)
    if (typeof Doc === 'object' && Doc.page) denpendPage.value = true
  },
  { deep: true },
)

const { proxy } = <ComponentInternalInstance>getCurrentInstance()

/* 加载用户设置 */
const mainStore = useMainStore()
const { settings } = storeToRefs(mainStore)
onMounted(() =>
  App.setThemeLayout((<ComponentPublicInstance>proxy).$el.offsetParent.classList, settings.value.theme.layout),
)
provide('settings', settings)
provide('mainStore', mainStore)
provide('settingsMethod', {
  setThemeLayout: () =>
    App.setThemeLayout(
      (<ComponentPublicInstance>proxy).$el.offsetParent.classList,
      settings.value.theme
        .layout /* === 'light' ? settings.value.theme.primary.toLowerCase().replace(' ', '') : settings.value.theme.layout */,
    ),
})
</script>
