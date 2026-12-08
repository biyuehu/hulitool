<template>
  <mdui-dialog :open="open" headline="设置" close-on-overlay-click @close.self="emit('update:open', false)">
    <div style="display: flex; flex-direction: column; gap: 16px; min-width: 300px;">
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
            settings.theme.layout = ($event.target as HTMLInputElement).value as ThemeLayout;
            setThemeLayout(settings.theme.layout);
          "
        >
          <mdui-radio v-for="color in ThemeData.layout" :key="color" :value="color.toLowerCase()">
            {{ color }}
          </mdui-radio>
        </mdui-radio-group>
      </div>
    </div>
    <mdui-button
      slot="action"
      variant="text"
      @click="
        mainStore.setDefaultTheme();
        setThemeLayout(settings.theme.layout);
      "
    >
      恢复默认设置
    </mdui-button>
    <mdui-button slot="action" variant="tonal" @click="saveAndClose">确定</mdui-button>
  </mdui-dialog>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia'
import ThemeData from '@/data/ThemeData.json'
import { type ThemeLayout, useMainStore } from '@/store'
import { setThemeLayout, tips } from '@/utils/browser'

defineProps<{ open: boolean }>()
const emit = defineEmits<{ 'update:open': [value: boolean] }>()

const mainStore = useMainStore()
const { settings } = storeToRefs(mainStore)

const saveAndClose = (): void => {
  emit('update:open', false)
  tips('保存成功')
}
</script>
