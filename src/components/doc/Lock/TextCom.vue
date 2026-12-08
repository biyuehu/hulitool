<template>
  <CodecPanel
    before-label="转义前"
    after-label="转义后"
    encode-text="转义"
    decode-text="去转义"
    :rows="8"
    :initial-before="initialBefore"
    :encode="encodeText"
    :decode="decodeText"
  />
</template>

<script setup lang="ts">
import CodecPanel from '@/components/CodecPanel.vue'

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

const initialBefore = `[
    {
        "path": "/doc/bilicomponent",
        "icon": "<svg class="icon" style="width: 1em;" fill="#EB5480" p-id="1511"></svg>",
        "name": "B站查成分"
    }
]`
</script>
