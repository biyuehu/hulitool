<template>
  <CodecPanel
    before-label="编码前"
    after-label="编码后"
    encode-text="编码"
    decode-text="解码"
    :rows="8"
    :initial-before="initialBefore"
    :encode="(val) => encodeUnicode(val, type, decimal, allcode)"
    :decode="decodeUnicode"
  >
    <template #controls>
      <mdui-select
        :value="String(type)"
        @change="type = Number(($event.target as HTMLInputElement).value) as 0 | 1"
        style="width: 120px;"
      >
        <mdui-menu-item value="0">\u____</mdui-menu-item>
        <mdui-menu-item value="1" disabled>&#____;</mdui-menu-item>
      </mdui-select>
      <mdui-tooltip content="默认只编码非ASCLL字符">
        <mdui-checkbox :checked="allcode" @change="allcode = ($event.target as HTMLInputElement).checked"
          >全部编码</mdui-checkbox
        >
      </mdui-tooltip>
      <mdui-checkbox
        v-if="type === 1"
        :checked="decimal"
        @change="decimal = ($event.target as HTMLInputElement).checked"
        >十进制编码</mdui-checkbox
      >
    </template>
  </CodecPanel>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import CodecPanel from '@/components/CodecPanel.vue'

const encodeUnicode = (code: string, mode: 0 | 1, isDecimal: boolean, all: boolean): string => {
  const ASCLL = ` !"#&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^—·abcdefghijklmnopqrstuvwxyz{|}~\n`
  return code
    .split('')
    .map((key) =>
      ASCLL.includes(key) && !all
        ? key
        : mode === 1
          ? `&#${key.charCodeAt(0).toString(isDecimal ? 10 : 16)}`.toUpperCase()
          : `\\u${key.charCodeAt(0).toString(16).padStart(4, '0')}`,
    )
    .join('')
}
const decodeUnicode = (code: string): string =>
  JSON.parse(
    `{"text": "${code
      .replace(/\\/g, '\\\\')
      .replace(/\r/g, '\\r')
      .replace(/\n/g, '\\n')
      .replace(/\t/g, '\\t')
      .replace(/\b/g, '\\b')
      .replace(/"/g, '\\"')
      .replace(/'/g, "\\'")
      .replace(/\\\\u/g, '\\u')}"}`,
  ).text

const initialBefore = `The universe said I love you,and because you are love\n宇宙说我爱你，因为你就是爱`
const type = ref<0 | 1>(0)
const decimal = ref(false)
const allcode = ref(false)
</script>
