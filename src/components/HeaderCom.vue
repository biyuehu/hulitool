<template>
  <mdui-top-app-bar scroll-behavior="elevate" style="background-color: rgb(var(--mdui-color-surface-container));">
    <mdui-button-icon icon="menu" @click="drawerOpen = !drawerOpen"></mdui-button-icon>
    <mdui-top-app-bar-title>
      <router-link to="/" style="color: inherit; text-decoration: none;">HULITool</router-link>
    </mdui-top-app-bar-title>
    <mdui-tooltip content="设置">
      <mdui-button-icon icon="settings" @click="emit('openSettings')"></mdui-button-icon>
    </mdui-tooltip>
    <mdui-tooltip content="关于">
      <router-link to="/about" style="color: inherit;">
        <mdui-button-icon icon="info"></mdui-button-icon>
      </router-link>
    </mdui-tooltip>
    <mdui-tooltip content="前往糊狸博客">
      <mdui-button-icon
        icon="favorite"
        href="https://hotaru.icu"
        target="_blank"
        style="color: red;"
      ></mdui-button-icon>
    </mdui-tooltip>
  </mdui-top-app-bar>

  <mdui-navigation-drawer :open="drawerOpen" close-on-overlay-click class="drawer" @close.self="drawerOpen = false">
    <div class="drawer-scroll">
      <mdui-list style="padding-top: 0;">
        <mdui-list-item @click="go('/')">
          <mdui-icon slot="icon" name="home" style="color: #2196f3;"></mdui-icon>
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
              </mdui-list-item>
            </div>
          </mdui-collapse-item>
        </mdui-collapse>
      </mdui-list>
    </div>
  </mdui-navigation-drawer>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { toolGroups } from '@/router/toolRoutes'

const emit = defineEmits<{ openSettings: [] }>()
const router = useRouter()
const drawerOpen = ref(false)
const go = (path: string): void => {
  drawerOpen.value = false
  router.push(path)
}
</script>

<style scoped>
.drawer {
  border-right: 1px solid rgb(var(--mdui-color-outline-variant));
}

.drawer::part(panel) {
  overflow: hidden;
}

.drawer-scroll {
  height: 100%;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-gutter: stable;
  scrollbar-width: thin;
  scrollbar-color: rgba(var(--mdui-color-on-surface), 0.22) transparent;
}

.drawer-scroll::-webkit-scrollbar {
  width: 6px;
}

.drawer-scroll::-webkit-scrollbar-track {
  background: transparent;
}

.drawer-scroll::-webkit-scrollbar-thumb {
  background: rgba(var(--mdui-color-on-surface), 0.22);
  border-radius: 999px;
}

.drawer-scroll::-webkit-scrollbar-thumb:hover {
  background: rgba(var(--mdui-color-on-surface), 0.38);
}

.svg-icon {
  display: inline-flex;
  color: rgb(var(--mdui-color-primary));
}

.svg-icon :deep(svg) {
  fill: currentColor;
}
</style>
