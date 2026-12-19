<template>
  <div class="tool-stack tool-stack--compact">
    <mdui-card class="panel-card panel-card--compact">
      <div class="io-toolbar-row">
        <div class="io-select-group">
          <mdui-select
            label="输入格式"
            :value="fromFormat"
            @change="onFromFormatChange(($event.target as HTMLInputElement).value as TableFormat)"
            class="format-select"
          >
            <mdui-menu-item value="csv">CSV</mdui-menu-item>
            <mdui-menu-item value="tsv">TSV</mdui-menu-item>
            <mdui-menu-item value="markdown">Markdown</mdui-menu-item>
            <mdui-menu-item value="json">JSON 数组</mdui-menu-item>
          </mdui-select>
          <mdui-select
            label="输出格式"
            :value="toFormat"
            @change="toFormat = ($event.target as HTMLInputElement).value as TableFormat"
            class="format-select"
          >
            <mdui-menu-item value="markdown">Markdown</mdui-menu-item>
            <mdui-menu-item value="json">JSON 数组</mdui-menu-item>
            <mdui-menu-item value="csv">CSV</mdui-menu-item>
            <mdui-menu-item value="tsv">TSV</mdui-menu-item>
          </mdui-select>
          <mdui-select
            v-if="toFormat === 'markdown'"
            label="对齐"
            :value="align"
            @change="align = ($event.target as HTMLInputElement).value as TableAlign"
            class="align-select"
          >
            <mdui-menu-item value="left">左对齐</mdui-menu-item>
            <mdui-menu-item value="center">居中</mdui-menu-item>
            <mdui-menu-item value="right">右对齐</mdui-menu-item>
          </mdui-select>
          <mdui-text-field
            v-if="fromFormat === 'csv' || toFormat === 'csv'"
            class="delim-field"
            label="分隔符"
            maxlength="1"
            :value="customDelim"
            @input="customDelim = ($event.target as HTMLInputElement).value || ','"
          ></mdui-text-field>
        </div>

        <div class="io-action-group">
          <mdui-button variant="text" icon="delete_sweep" @click="clearInput">清空</mdui-button>
        </div>
      </div>
    </mdui-card>

    <div class="io-grid">
      <mdui-card class="panel-card panel-card--compact">
        <div class="io-header">
          <span class="io-title">输入 ({{ fromFormat.toUpperCase() }})</span>
          <span class="io-meta">{{ inputLineCount }} 行</span>
        </div>
        <mdui-text-field
          label="输入表格内容"
          rows="11"
          :value="input"
          @input="input = ($event.target as HTMLInputElement).value"
        ></mdui-text-field>
      </mdui-card>

      <mdui-card class="panel-card panel-card--compact">
        <div class="io-header">
          <span class="io-title">转换结果 ({{ toFormat.toUpperCase() }})</span>
          <mdui-button
            v-if="converted.ok && converted.output"
            size="small"
            variant="text"
            icon="content_copy"
            @click="copyContent(converted.output)"
          >
            复制
          </mdui-button>
        </div>
        <mdui-text-field
          label="输出结果"
          rows="11"
          readonly
          :value="converted.ok ? converted.output : ''"
        ></mdui-text-field>
      </mdui-card>
    </div>

    <div v-if="!converted.ok" class="error-text">{{ converted.error }}</div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  jsonObjectsToRows,
  markdownToRows,
  parseDelimited,
  rowsToDelimited,
  rowsToJsonObjects,
  rowsToMarkdown,
  type TableAlign,
} from '@/core/tableConvert'
import { copyContent } from '@/utils/browser'

type TableFormat = 'csv' | 'tsv' | 'markdown' | 'json'

const SAMPLES: Record<TableFormat, string> = {
  csv: 'name,birthday,moe\nArimura Romi,09-11,My oshi!!\nHimeno Sena,06-12,My oshi!',
  tsv: 'name\tbirthday\tmoe\nArimura Romi\t09-11\tMy oshi!!\nHimeno Sena\t06-12\tMy oshi!',
  markdown:
    '| name | birthday | moe |\n| --- | --- | --- |\n| Arimura Romi | 09-11 | My oshi!! |\n| Himeno Sena | 06-12 | My oshi! |',
  json: '[\n  { "name": "Arimura Romi", "birthday": "09-11", "moe": "My oshi!!" },\n  { "name": "Himeno Sena", "birthday": "06-12", "moe": "My oshi!" }\n]',
}

const fromFormat = ref<TableFormat>('csv')
const toFormat = ref<TableFormat>('markdown')
const align = ref<TableAlign>('left')
const customDelim = ref(',')
const input = ref(SAMPLES.csv)

const inputLineCount = computed(() => (input.value ? input.value.split(/\r?\n/).length : 0))

const onFromFormatChange = (next: TableFormat): void => {
  fromFormat.value = next
}

const clearInput = (): void => {
  input.value = ''
}

const converted = computed<{ ok: true; output: string } | { ok: false; error: string }>(() => {
  try {
    let rows: string[][]
    if (fromFormat.value === 'csv') rows = parseDelimited(input.value, customDelim.value)
    else if (fromFormat.value === 'tsv') rows = parseDelimited(input.value, '\t')
    else if (fromFormat.value === 'markdown') rows = markdownToRows(input.value)
    else rows = jsonObjectsToRows(JSON.parse(input.value))

    if (toFormat.value === 'csv') return { ok: true, output: rowsToDelimited(rows, customDelim.value) }
    if (toFormat.value === 'tsv') return { ok: true, output: rowsToDelimited(rows, '\t') }
    if (toFormat.value === 'markdown') return { ok: true, output: rowsToMarkdown(rows, align.value) }
    return { ok: true, output: JSON.stringify(rowsToJsonObjects(rows), null, 2) }
  } catch (err) {
    return { ok: false, error: `转换失败：${err instanceof Error ? err.message : String(err)}` }
  }
})
</script>

<style scoped>
.format-select {
  flex: 1 1 136px;
  min-width: 120px;
}

.align-select {
  flex: 0 1 116px;
  min-width: 108px;
}

.delim-field {
  flex: 0 1 96px;
  min-width: 88px;
}
</style>
