<template>
  <div style="display: flex; flex-direction: column; gap: 12px;">
    <div style="display: flex; flex-wrap: wrap; gap: 8px;">
      <mdui-chip v-for="p in PRESETS" :key="p.expr" @click="expr = p.expr">{{ p.label }}</mdui-chip>
    </div>

    <div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center;">
      <mdui-text-field
        style="flex: 1; min-width: 240px;"
        label="Cron 表达式（支持 5 位 / 6 位秒级）"
        :value="expr"
        @input="expr = ($event.target as HTMLInputElement).value"
      ></mdui-text-field>
      <mdui-select
        label="时区"
        :value="timeZone"
        @change="timeZone = ($event.target as HTMLInputElement).value"
        style="width: 200px;"
      >
        <mdui-menu-item value="Asia/Shanghai">Asia/Shanghai (UTC+8)</mdui-menu-item>
        <mdui-menu-item value="UTC">UTC</mdui-menu-item>
        <mdui-menu-item value="Asia/Tokyo">Asia/Tokyo (UTC+9)</mdui-menu-item>
        <mdui-menu-item value="America/New_York">America/New_York</mdui-menu-item>
      </mdui-select>
      <mdui-select
        label="预览次数"
        :value="String(count)"
        @change="count = Number(($event.target as HTMLInputElement).value)"
        style="width: 110px;"
      >
        <mdui-menu-item value="5">5 次</mdui-menu-item>
        <mdui-menu-item value="10">10 次</mdui-menu-item>
        <mdui-menu-item value="15">15 次</mdui-menu-item>
      </mdui-select>
    </div>

    <mdui-card v-if="!preview.ok" style="width: 100%; padding: 16px;">
      <span style="color: red;">表达式错误：{{ preview.error }}</span>
    </mdui-card>

    <mdui-card v-else style="width: 100%; padding: 16px;">
      <div style="margin-bottom: 10px;"><strong>结构说明：</strong>{{ preview.description }}</div>
      <div style="display: flex; flex-direction: column; gap: 6px; font-family: monospace;">
        <div v-for="(run, idx) in preview.runs" :key="run.iso">
          {{ idx + 1 }}. {{ run.formatted }}
          <span style="opacity: 0.65;">({{ run.iso }})</span>
        </div>
      </div>
    </mdui-card>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { previewCronRuns } from '@/core/cron'

const PRESETS = [
  { label: '每 5 分钟', expr: '*/5 * * * *' },
  { label: '每天 08:30', expr: '30 8 * * *' },
  { label: '工作日 09:00', expr: '0 9 * * 1-5' },
  { label: '每月最后一天', expr: '0 0 L * *' },
  { label: '每 10 秒 (6位)', expr: '*/10 * * * * *' },
]

const expr = ref('*/5 * * * *')
const timeZone = ref('Asia/Shanghai')
const count = ref(10)

const preview = computed(() => previewCronRuns(expr.value, count.value, timeZone.value, new Date()))
</script>
