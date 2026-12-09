<template>
  <div style="display: flex; flex-direction: column; gap: 12px;">
    <mdui-text-field
      label="输入中英文文本"
      rows="8"
      :value="text"
      @input="text = ($event.target as HTMLInputElement).value"
    ></mdui-text-field>

    <div style="display: flex; flex-wrap: wrap; gap: 8px;">
      <mdui-chip>总字符 {{ stats.totalChars }}</mdui-chip>
      <mdui-chip>中文 {{ stats.cjkChars }}</mdui-chip>
      <mdui-chip>英文词 {{ stats.latinWords }}</mdui-chip>
      <mdui-chip>UTF-8 {{ stats.bytes }} B</mdui-chip>
      <mdui-chip>预计阅读 {{ stats.readingMinutes }} 分钟</mdui-chip>
    </div>

    <mdui-card v-if="stats.topTokens.length > 0" style="width: 100%; padding: 16px;">
      <strong style="display: block; margin-bottom: 10px;">高频词 / 字（Top 15）</strong>
      <div style="display: flex; flex-wrap: wrap; gap: 8px;">
        <mdui-chip v-for="t in stats.topTokens" :key="t.token">{{ t.token }} × {{ t.count }}</mdui-chip>
      </div>
    </mdui-card>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { analyzeTextStats } from '@/core/cipherStats'

const text = ref('FoxTool 是一个纯前端工具箱，FoxTool uses Vue 3 and Bun.')
const stats = computed(() => analyzeTextStats(text.value))
</script>
