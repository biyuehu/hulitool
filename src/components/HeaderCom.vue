<template>
  <mdui-top-app-bar scroll-behavior="elevate" style="background-color: rgb(var(--mdui-color-surface-container));">
    <mdui-button-icon icon="menu" @click="drawerOpen = !drawerOpen"></mdui-button-icon>
    <mdui-top-app-bar-title>
      <router-link to="/" style="color: inherit; text-decoration: none;">HULITool</router-link>
    </mdui-top-app-bar-title>
    <mdui-tooltip content="设置">
      <mdui-button-icon icon="settings" @click="openSettings"></mdui-button-icon>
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

  <mdui-navigation-drawer
    :open="drawerOpen"
    close-on-overlay-click
    style="border-right: 1px solid rgb(var(--mdui-color-outline-variant));"
    @close.self="drawerOpen = false"
  >
    <mdui-list style="padding-top: 0;">
      <mdui-list-item @click="go('/')">
        <mdui-icon slot="icon" name="home" style="color: #2196f3;"></mdui-icon>
        主页
      </mdui-list-item>
      <mdui-collapse accordion>
        <mdui-collapse-item v-for="group in docGroups" :key="group.name">
          <mdui-list-item
            slot="header"
            end-icon="keyboard_arrow_down"
          >
            <mdui-icon
              v-if="group.icon.length < 20"
              slot="icon"
              :name="group.icon"
              style="color: rgb(var(--mdui-color-primary));"
            ></mdui-icon>
            <span
              v-else
              slot="icon"
              class="svg-icon"
              v-html="group.icon"
            ></span>
            {{ group.name }}
          </mdui-list-item>
          <div style="padding-left: 16px;">
            <mdui-list-item
              v-for="item in group.items"
              :key="item.path"
              @click="go(`/${item.meta.page ? 'page' : 'doc'}/${item.path}`)"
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
  </mdui-navigation-drawer>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { docGroups } from '@/router/docRoutes'

const router = useRouter()
const drawerOpen = ref(false)
const go = (path: string): void => {
  drawerOpen.value = false
  router.push(path)
}
const openSettings = (): void => {
  const dialog = document.getElementById('dialog-settings') as (HTMLElement & { open: boolean }) | null
  if (dialog) dialog.open = true
}
</script>

<style scoped>
.svg-icon {
  display: inline-flex;
  color: rgb(var(--mdui-color-primary));
}

.svg-icon :deep(svg) {
  fill: currentColor;
}
</style>
