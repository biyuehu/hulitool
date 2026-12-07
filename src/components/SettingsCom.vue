<template>
  <mdui-dialog id="dialog-settings" headline="设置" close-on-overlay-click>
    <div style="display: flex; flex-direction: column; gap: 16px; min-width: 300px;">
      <mdui-text-field
        label="ChatGPT Skey"
        :value="settings.skey"
        @input="settings.skey = ($event.target as HTMLInputElement).value"
        placeholder="请输入Skey"
      ></mdui-text-field>
      <mdui-text-field
        label="背景图片"
        :value="settings.background"
        @input="settings.background = ($event.target as HTMLInputElement).value"
        placeholder="请输入图片URL"
      ></mdui-text-field>
      <div>
        <div style="font-weight: 600; margin-bottom: 8px;">界面主题</div>
        <mdui-radio-group
          :value="settings.theme.layout"
          @change="
            settings.theme.layout = ($event.target as HTMLInputElement).value;
            method.setThemeLayout();
          "
        >
          <mdui-radio v-for="color in ThemeData.layout" :key="color" :value="color.toLowerCase()">
            {{ color === 'Time' ? '根据时间' : color }}
          </mdui-radio>
        </mdui-radio-group>
      </div>
    </div>
    <mdui-button slot="action" variant="text" @click="mainStore.setDefaultTheme()">恢复默认设置</mdui-button>
    <mdui-button slot="action" variant="tonal" @click="closeDialog">确定</mdui-button>
  </mdui-dialog>
</template>

<script setup lang="ts">
import type { storeToRefs } from 'pinia'
import { inject } from 'vue'
import { tips } from '@/function'
import ThemeData from '@/json/ThemeData.json'
import type { useMainStore } from '@/store'

const settings = inject('settings') as ReturnType<typeof storeToRefs<ReturnType<typeof useMainStore>>>['settings']
const mainStore = inject('mainStore') as ReturnType<typeof useMainStore>
const method = inject('settingsMethod') as { setThemeLayout: () => void }

const closeDialog = (): void => {
  const dialog = document.getElementById('dialog-settings') as (HTMLElement & { open: boolean }) | null
  if (dialog) dialog.open = false
  tips('保存成功')
}
</script>
