<template>
  <div>
    <div class="mdui-textfield mdui-textfield-not-empty">
      <label class="mdui-textfield-label">转义前</label>
      <textarea v-model="msg_before" rows="10" class="mdui-textfield-input"></textarea>
    </div>

    <button
      type="button"
      @click="msg_after = encodeText(msg_before)"
      class="child mdui-btn mdui-btn-dense mdui-color-theme-accent mdui-btn-raised mdui-ripple"
    >
      转义
    </button>
    <button
      type="button"
      @click="msg_before = decodeText(msg_after)"
      class="child mdui-btn mdui-btn-dense mdui-btn-raised mdui-ripple"
    >
      去转义
    </button>

    <div class="mdui-textfield mdui-textfield-not-empty">
      <label class="mdui-textfield-label">转义后</label>
      <textarea v-model="msg_after" rows="10" class="mdui-textfield-input"></textarea>
    </div>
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
