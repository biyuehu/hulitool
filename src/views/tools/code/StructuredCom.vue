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
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import CodemirrorCom from '@/components/CodemirrorCom.vue'
import { convertStructured, type StructuredFormat } from '@/core/structured'
import { copyContent } from '@/utils/browser'

const fromFormat = ref<StructuredFormat>('json')
const toFormat = ref<StructuredFormat>('yaml')
const sourceText = ref(
  '{\n  "name": "foxtool",\n  "version": "2.0.0",\n  "tools": [\n    { "id": "regex", "group": "code" },\n    { "id": "jwt", "group": "security" }\n  ]\n}',
)
const targetText = ref('')
const convertError = ref('')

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
</script>
