<template>
  <div style="display: flex; flex-direction: column; gap: 12px;">
    <mdui-text-field
      label="SVG 源码"
      rows="8"
      :value="rawSvg"
      @input="rawSvg = ($event.target as HTMLInputElement).value"
    ></mdui-text-field>

    <mdui-card v-if="!result.ok" style="width: 100%; padding: 16px;">
      <span style="color: red;">{{ result.error }}</span>
    </mdui-card>

    <template v-else>
      <div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center;">
        <mdui-chip>原始 {{ formatBytes(result.originalBytes) }}</mdui-chip>
        <mdui-chip>精简后 {{ formatBytes(result.optimizedBytes) }}</mdui-chip>
        <mdui-chip style="color: green;">压缩率 {{ result.savedPercent }}%</mdui-chip>
        <mdui-button variant="filled" icon="content_copy" @click="copyContent(result.svg)">复制精简结果</mdui-button>
      </div>

      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px;">
        <mdui-card style="padding: 16px; display: flex; flex-direction: column; align-items: center; gap: 8px;">
          <strong style="align-self: flex-start;">安全预览</strong>
          <img
            v-if="previewUrl"
            :src="previewUrl"
            alt="SVG 预览"
            style="max-width: 100%; max-height: 240px; object-fit: contain;"
          >
        </mdui-card>
        <mdui-card style="padding: 16px;">
          <strong style="display: block; margin-bottom: 8px;">精简输出</strong>
          <pre
            style="margin: 0; white-space: pre-wrap; word-break: break-all; font-size: 0.85rem;"
          >{{ result.svg }}</pre>
        </mdui-card>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watchEffect } from 'vue'
import { formatBytes } from '@/core/image'
import { optimizeSvg } from '@/core/svg'
import { copyContent } from '@/utils/browser'

const rawSvg = ref(
  `<!-- sample icon -->\n<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">\n  <metadata>foxtool</metadata>\n  <circle cx="60" cy="60" r="48" fill="#00bcd4" />\n  <path d="M40 62 L54 76 L82 46" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" />\n</svg>`,
)
const previewUrl = ref('')

const result = computed(() => optimizeSvg(rawSvg.value))

const revokeUrl = (): void => {
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
}

watchEffect(() => {
  revokeUrl()
  previewUrl.value = result.value.ok ? URL.createObjectURL(new Blob([result.value.svg], { type: 'image/svg+xml' })) : ''
})

onBeforeUnmount(revokeUrl)
</script>
