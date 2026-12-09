<template>
  <div style="display: flex; flex-direction: column; gap: 14px;">
    <div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center;">
      <mdui-select
        label="源格式"
        :value="fromFormat"
        @change="fromFormat = ($event.target as HTMLInputElement).value as StructuredFormat"
        style="width: 130px;"
      >
        <mdui-menu-item value="json">JSON</mdui-menu-item>
        <mdui-menu-item value="yaml">YAML</mdui-menu-item>
        <mdui-menu-item value="toml">TOML</mdui-menu-item>
      </mdui-select>
      <mdui-select
        label="目标格式"
        :value="toFormat"
        @change="toFormat = ($event.target as HTMLInputElement).value as StructuredFormat"
        style="width: 130px;"
      >
        <mdui-menu-item value="yaml">YAML</mdui-menu-item>
        <mdui-menu-item value="toml">TOML</mdui-menu-item>
        <mdui-menu-item value="json">JSON</mdui-menu-item>
      </mdui-select>
      <mdui-button variant="filled" icon="swap_horiz" @click="runConvert">转换</mdui-button>
    </div>

    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 12px;">
      <div>
        <div style="font-weight: 600; margin-bottom: 6px;">输入 ({{ fromFormat.toUpperCase() }})</div>
        <CodemirrorCom v-model="sourceText" :lang="fromFormat === 'json' ? 'json' : 'text'" />
      </div>
      <div>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
          <span style="font-weight: 600;">输出 ({{ toFormat.toUpperCase() }})</span>
          <mdui-button v-if="targetText" variant="text" icon="content_copy" @click="copyContent(targetText)"
            >复制</mdui-button
          >
        </div>
        <CodemirrorCom v-model="targetText" :lang="toFormat === 'json' ? 'json' : 'text'" />
      </div>
    </div>

    <div v-if="convertError" style="color: red;">转换失败：{{ convertError }}</div>

    <mdui-card style="width: 100%; padding: 16px;">
      <strong style="display: block; margin-bottom: 8px;">JSONPath 路径提取（基于当前源数据）</strong>
      <mdui-text-field
        label="支持 $、.key、[0]、[*]、..key"
        :value="jsonPathExpr"
        @input="jsonPathExpr = ($event.target as HTMLInputElement).value"
      ></mdui-text-field>
      <div v-if="!extracted.ok" style="color: red; margin-top: 8px;">{{ extracted.error }}</div>
      <pre v-else style="margin: 10px 0 0; white-space: pre-wrap; word-break: break-all;">{{
        JSON.stringify(extracted.values, null, 2)
      }}</pre>
    </mdui-card>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import CodemirrorCom from '@/components/CodemirrorCom.vue'
import { convertStructured, extractJsonPath, parseStructured, type StructuredFormat } from '@/core/structured'
import { copyContent } from '@/utils/browser'

const fromFormat = ref<StructuredFormat>('json')
const toFormat = ref<StructuredFormat>('yaml')
const sourceText = ref(
  '{\n  "name": "foxtool",\n  "version": "2.0.0",\n  "tools": [\n    { "id": "regex", "group": "code" },\n    { "id": "jwt", "group": "security" }\n  ]\n}',
)
const targetText = ref('')
const convertError = ref('')
const jsonPathExpr = ref('$.tools[*].id')

const runConvert = (): void => {
  const res = convertStructured(sourceText.value, fromFormat.value, toFormat.value)
  if (res.ok) {
    targetText.value = res.output
    convertError.value = ''
  } else {
    convertError.value = res.error
  }
}

runConvert()

const extracted = computed(() => {
  try {
    return extractJsonPath(parseStructured(sourceText.value, fromFormat.value), jsonPathExpr.value)
  } catch (err) {
    return { ok: false as const, error: `源数据解析失败：${err instanceof Error ? err.message : String(err)}` }
  }
})
</script>
