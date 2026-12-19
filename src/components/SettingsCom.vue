<template>
  <mdui-dialog :open="open" headline="设置" close-on-overlay-click @close.self="emit('update:open', false)">
    <div class="settings-body">
      <mdui-text-field
        label="背景图片"
        :value="settings.background"
        @input="settings.background = ($event.target as HTMLInputElement).value"
        placeholder="留空则使用当前配色默认背景图"
      ></mdui-text-field>
      <div>
        <div class="settings-label">配色主题</div>
        <div class="palette-grid">
          <button
            v-for="palette in THEME_PALETTES"
            :key="palette.id"
            type="button"
            class="palette-card"
            :class="{ active: activePaletteId === palette.id }"
            :aria-pressed="activePaletteId === palette.id"
            @click="selectPalette(palette.id)"
          >
            <span class="palette-swatches" aria-hidden="true">
              <span class="palette-dot" :style="{ backgroundColor: palette.brand }"></span>
              <span class="palette-dot" :style="{ backgroundColor: palette.accent }"></span>
            </span>
            <span class="palette-name">{{ palette.name }}</span>
            <mdui-icon v-if="activePaletteId === palette.id" name="check_circle" class="palette-check"></mdui-icon>
          </button>
        </div>
      </div>
      <div>
        <div class="settings-label">界面主题</div>
        <mdui-radio-group
          :value="settings.theme.layout"
          @change="
            settings.theme.layout = ($event.target as HTMLInputElement).value as ThemeLayout;
            setThemeLayout(settings.theme.layout);
          "
        >
          <mdui-radio v-for="color in ['Auto', 'Light', 'Dark']" :key="color" :value="color.toLowerCase()">
            {{ color }}
          </mdui-radio>
        </mdui-radio-group>
      </div>
    </div>
    <mdui-button slot="action" variant="text" @click="resetSettings">恢复默认设置</mdui-button>
    <mdui-button slot="action" variant="tonal" @click="saveAndClose">确定</mdui-button>
  </mdui-dialog>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed } from 'vue'
import { resolveThemePalette, THEME_PALETTES, type ThemePaletteId } from '@/core/theme'
import { type ThemeLayout, useMainStore } from '@/store'
import { setThemeLayout, setThemePalette, tips } from '@/utils/browser'

defineProps<{ open: boolean }>()
const emit = defineEmits<{ 'update:open': [value: boolean] }>()

const mainStore = useMainStore()
const { settings } = storeToRefs(mainStore)
const activePaletteId = computed(() => resolveThemePalette(settings.value.theme.palette).id)

const selectPalette = (paletteId: ThemePaletteId): void => {
  settings.value.theme.palette = paletteId
  setThemePalette(paletteId)
}

const resetSettings = (): void => {
  mainStore.setDefaultTheme()
  setThemeLayout(settings.value.theme.layout)
  setThemePalette(resolveThemePalette(settings.value.theme.palette).id)
}

const saveAndClose = (): void => {
  emit('update:open', false)
  tips('保存成功')
}
</script>

<style scoped>
.settings-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 320px;
}

.settings-label {
  font-weight: 600;
  margin-bottom: 8px;
}

.palette-grid {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.palette-card {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid rgba(var(--mdui-color-outline-variant), 0.7);
  background: rgb(var(--mdui-color-surface-container-low));
  color: rgb(var(--mdui-color-on-surface));
  font-size: 0.9rem;
  text-align: left;
  cursor: pointer;
  transition:
    border-color 0.16s ease,
    background-color 0.16s ease;
}

.palette-card:hover {
  border-color: rgb(var(--mdui-color-primary));
}

.palette-card.active {
  border-color: rgb(var(--mdui-color-primary));
  background: rgba(var(--mdui-color-primary-container), 0.55);
  color: rgb(var(--mdui-color-on-primary-container));
  font-weight: 600;
}

.palette-swatches {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.palette-dot {
  width: 16px;
  height: 16px;
  border-radius: 999px;
  border: 1px solid rgba(0, 0, 0, 0.12);
}

.palette-name {
  flex: 1;
  min-width: 0;
}

.palette-check {
  color: rgb(var(--mdui-color-primary));
  font-size: 20px;
}
</style>
