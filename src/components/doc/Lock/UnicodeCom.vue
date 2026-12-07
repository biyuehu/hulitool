<template>
  <div style="display: flex; flex-direction: column; gap: 12px;">
    <mdui-text-field
      label="编码前"
      rows="8"
      :value="msg_before"
      @input="msg_before = ($event.target as HTMLInputElement).value"
    ></mdui-text-field>
    <div style="display: flex; align-items: center; flex-wrap: wrap; gap: 10px;">
      <mdui-button variant="filled" @click="msg_after = encodeUnicode(msg_before, type, decimal, allcode)"
        >编码</mdui-button
      >
      <mdui-button variant="elevated" @click="msg_before = decodeUnicode(msg_after)">解码</mdui-button>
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
    </div>
    <mdui-text-field
      label="编码后"
      rows="8"
      :value="msg_after"
      @input="msg_after = ($event.target as HTMLInputElement).value"
    ></mdui-text-field>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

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

const msg_before = ref(`The universe said I love you,and because you are love\n宇宙说我爱你，因为你就是爱`),
  msg_after = ref(''),
  type = ref<0 | 1>(0),
  decimal = ref<boolean>(false),
  allcode = ref<boolean>(false)
</script>
