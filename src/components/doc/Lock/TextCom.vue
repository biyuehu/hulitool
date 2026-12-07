<template>
  <div style="display: flex; flex-direction: column; gap: 12px;">
    <mdui-text-field
      label="转义前"
      rows="8"
      :value="msg_before"
      @input="msg_before = ($event.target as HTMLInputElement).value"
    ></mdui-text-field>
    <div>
      <mdui-button variant="filled" class="child" @click="msg_after = encodeText(msg_before)">转义</mdui-button>
      <mdui-button variant="elevated" class="child" @click="msg_before = decodeText(msg_after)">去转义</mdui-button>
    </div>
    <mdui-text-field
      label="转义后"
      rows="8"
      :value="msg_after"
      @input="msg_after = ($event.target as HTMLInputElement).value"
    ></mdui-text-field>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const replaceByMap = (code: string, map: Record<string, string>, pattern: RegExp): string =>
  code.length === 0 ? '' : code.replace(pattern, (m) => map[m])
const encodeText = (code: string): string =>
  replaceByMap(
    code,
    { '\\': '\\\\', '\r': '\\r', '\n': '\\n', '\t': '\\t', '\b': '\\b', '"': '\\"', "'": "\\'" },
    /[\\\r\n\t\b"']/g,
  )
const decodeText = (code: string): string =>
  replaceByMap(
    code,
    { '\\r': '\r', '\\n': '\n', '\\t': '\t', '\\b': '\b', '\\\\': '\\', '\\"': '"', "\\'": "'" },
    /\\[rntb\\'"]/g,
  )

const msg_before = ref(`[
    {
        "path": "/doc/bilicomponent",
        "icon": "<svg class="icon" style="width: 1em;" fill="#EB5480" p-id="1511"></svg>",
        "name": "B站查成分"
    }
]`),
  msg_after = ref('')
</script>
