<template>
  <div style="display: flex; flex-direction: column; gap: 12px;">
    <div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center;">
      <mdui-select
        label="输入格式"
        :value="fromFormat"
        @change="fromFormat = ($event.target as HTMLInputElement).value as TableFormat"
        style="width: 140px;"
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
        style="width: 140px;"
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
        style="width: 120px;"
      >
        <mdui-menu-item value="left">左对齐</mdui-menu-item>
        <mdui-menu-item value="center">居中</mdui-menu-item>
        <mdui-menu-item value="right">右对齐</mdui-menu-item>
      </mdui-select>
      <mdui-text-field
        v-if="fromFormat === 'csv' || toFormat === 'csv'"
        style="width: 100px;"
        label="分隔符"
        maxlength="1"
        :value="customDelim"
        @input="customDelim = ($event.target as HTMLInputElement).value || ','"
      ></mdui-text-field>
    </div>

    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 12px;">
      <mdui-text-field
        label="输入内容"
        rows="10"
        :value="input"
        @input="input = ($event.target as HTMLInputElement).value"
      ></mdui-text-field>
      <mdui-text-field
        label="转换结果"
        rows="10"
        readonly
        :value="converted.ok ? converted.output : ''"
      ></mdui-text-field>
    </div>

    <div v-if="!converted.ok" style="color: red;">{{ converted.error }}</div>
    <div v-else>
      <mdui-button variant="filled" icon="content_copy" @click="copyContent(converted.output)">复制结果</mdui-button>
    </div>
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

const fromFormat = ref<TableFormat>('csv')
const toFormat = ref<TableFormat>('markdown')
const align = ref<TableAlign>('left')
const customDelim = ref(',')
const input = ref('name,role,lang\nFoxTool,Toolbox,TypeScript\nBun,Runtime,Zig')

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
