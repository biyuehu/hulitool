<template>
  <mdui-top-app-bar scroll-behavior="elevate" class="header-bar">
    <mdui-button-icon icon="menu" @click="drawerOpen = !drawerOpen"></mdui-button-icon>
    <mdui-top-app-bar-title>
      <router-link to="/" style="color: inherit; text-decoration: none;">{{ APP_INFO.name }}</router-link>
    </mdui-top-app-bar-title>
    <mdui-tooltip content="设置">
      <mdui-button-icon icon="settings" @click="emit('openSettings')"></mdui-button-icon>
    </mdui-tooltip>
    <mdui-tooltip content="关于">
      <router-link to="/about" style="color: inherit;">
        <mdui-button-icon icon="info"></mdui-button-icon>
      </router-link>
    </mdui-tooltip>
    <mdui-tooltip content="前往路美小窝">
      <mdui-button-icon
        icon="favorite"
        :href="SITE_URLS.portal"
        target="_blank"
        style="color: var(--romi-brand);"
      ></mdui-button-icon>
    </mdui-tooltip>
  </mdui-top-app-bar>

  <mdui-navigation-drawer
    ref="drawerRef"
    :open="drawerOpen"
    close-on-overlay-click
    class="drawer"
    @close.self="drawerOpen = false"
    @opened="syncDrawerScroll"
  >
    <mdui-list class="drawer-list">
      <mdui-list-item @click="go('/')">
        <mdui-icon slot="icon" name="home" style="color: rgb(var(--mdui-color-primary));"></mdui-icon>
        主页
      </mdui-list-item>
      <mdui-collapse>
        <mdui-collapse-item v-for="group in toolGroups" :key="group.name" :value="group.name">
          <mdui-list-item slot="header" end-icon="keyboard_arrow_down">
            <mdui-icon
              v-if="group.icon.length < 20"
              slot="icon"
              :name="group.icon"
              style="color: rgb(var(--mdui-color-primary));"
            ></mdui-icon>
            <span v-else slot="icon" class="svg-icon" v-html="group.icon"></span>
            {{ group.name }}
          </mdui-list-item>
          <div style="padding-left: 16px;">
            <mdui-list-item
              v-for="item in group.items"
              :key="item.path"
              :description-line="1"
              @click="go(`/${item.meta.page ? 'page' : 'tool'}/${item.path}`)"
            >
              <mdui-icon
                v-if="item.meta.icon && item.meta.icon.length < 20"
                slot="icon"
                :name="item.meta.icon"
                style="color: rgb(var(--mdui-color-primary));"
              ></mdui-icon>
              <span
                v-else-if="item.meta.icon && item.meta.icon.length >= 20"
                slot="icon"
                class="svg-icon"
                v-html="item.meta.icon"
              ></span>
              {{ item.meta.name }}
              <span v-if="group.name !== '在线接口' && item.meta.descr" slot="description">{{ item.meta.descr }}</span>
            </mdui-list-item>
          </div>
        </mdui-collapse-item>
      </mdui-collapse>
    </mdui-list>
  </mdui-navigation-drawer>
</template>

<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { useRouter } from 'vue-router'
import { APP_INFO, SITE_URLS } from '@/constant'
import { toolGroups } from '@/router/toolRoutes'

const emit = defineEmits<{ openSettings: [] }>()
const router = useRouter()
const drawerOpen = ref(false)
const drawerRef = ref<HTMLElement | null>(null)

const syncDrawerScroll = async (): Promise<void> => {
  await nextTick()
  const panel = drawerRef.value?.shadowRoot?.querySelector<HTMLElement>('.panel')
  if (!panel) return
  const prevTop = panel.scrollTop
  panel.style.overflowY = 'hidden'
  void panel.offsetHeight
  panel.style.overflowY = 'auto'
  panel.scrollTop = prevTop
}

const go = (path: string): void => {
  drawerOpen.value = false
  router.push(path)
}
</script>

<style scoped>
.header-bar {
  background-color: rgba(var(--mdui-color-surface-container), 0.86);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-bottom: 1px solid rgba(var(--mdui-color-outline-variant), 0.55);
}

.drawer {
  height: calc(100dvh - 64px);
  max-height: calc(100dvh - 64px);
  border-right: 1px solid rgb(var(--mdui-color-outline-variant));
}

.drawer[mobile],
.drawer[modal]:not([modal="false"]) {
  height: 100dvh;
  max-height: 100dvh;
}

.drawer::part(panel) {
  height: 100%;
  max-height: 100%;
  box-sizing: border-box;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-gutter: stable;
  scrollbar-width: thin;
  scrollbar-color: rgba(var(--mdui-color-on-surface), 0.22) transparent;
}

.drawer-list {
  display: block;
  padding: 0 0 32px;
}

.svg-icon {
  display: inline-flex;
  color: rgb(var(--mdui-color-primary));
}

.svg-icon :deep(svg) {
  fill: currentColor;
}
</style>
