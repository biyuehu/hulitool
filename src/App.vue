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
    <HeaderCom @open-settings="settingsOpen = true" />
    <mdui-layout-main>
      <router-view />
    </mdui-layout-main>
    <SettingsCom v-model:open="settingsOpen" />
  </mdui-layout>
</template>

<style scoped>
.bg:before {
  background-image: var(--background-image);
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
