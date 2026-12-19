<template>
  <div style="display: flex; flex-direction: column; gap: 16px;">
    <CodecPanel
      before-label="编码前"
      after-label="编码后"
      encode-text="编码"
      decode-text="解码"
      :rows="6"
      initial-before="https://t.arimuraromi.com/#/tool/url?name=romi&tag=工具"
      :encode="encodeURIComponent"
      :decode="decodeURIComponent"
    />

    <mdui-card style="width: 100%; padding: 16px;">
      <strong style="display: block; margin-bottom: 10px;">Query 参数拆解与拼装</strong>
      <mdui-text-field
        label="输入完整 URL 或 Query 字符串"
        :value="rawUrl"
        @input="onRawInput(($event.target as HTMLInputElement).value)"
      ></mdui-text-field>

      <div style="display: flex; flex-direction: column; gap: 8px; margin-top: 12px;">
        <div v-for="(item, idx) in params" :key="idx" style="display: flex; gap: 8px; align-items: center;">
          <mdui-text-field
            style="flex: 1;"
            label="Key"
            :value="item.key"
            @input="item.key = ($event.target as HTMLInputElement).value"
          ></mdui-text-field>
          <mdui-text-field
            style="flex: 2;"
            label="Value"
            :value="item.value"
            @input="item.value = ($event.target as HTMLInputElement).value"
          ></mdui-text-field>
          <mdui-button-icon icon="delete" @click="params.splice(idx, 1)"></mdui-button-icon>
        </div>
        <div>
          <mdui-button variant="text" icon="add" @click="params.push({ key: '', value: '' })">新增参数</mdui-button>
        </div>
      </div>

      <div style="margin-top: 12px; display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
        <mdui-text-field style="flex: 1;" label="拼装结果" readonly :value="assembledUrl"></mdui-text-field>
        <mdui-button variant="filled" icon="content_copy" @click="copyContent(assembledUrl)">复制链接</mdui-button>
      </div>
    </mdui-card>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import CodecPanel from '@/components/CodecPanel.vue'
import { buildUrlQuery, parseUrlQuery, type QueryParam } from '@/core/url'
import { copyContent } from '@/utils/browser'

const rawUrl = ref('https://t.arimuraromi.com/search?q=romitool&lang=zh-CN#top')
const initial = parseUrlQuery(rawUrl.value)
const baseUrl = ref(initial.base)
const hashPart = ref(initial.hash)
const params = ref<QueryParam[]>(initial.params)

const onRawInput = (val: string): void => {
  rawUrl.value = val
  const parsed = parseUrlQuery(val)
  baseUrl.value = parsed.base
  hashPart.value = parsed.hash
  params.value = parsed.params
}

const assembledUrl = computed(() => buildUrlQuery(baseUrl.value, hashPart.value, params.value))
</script>
