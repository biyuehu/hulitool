<template>
  <div style="display: flex; flex-direction: column; gap: 16px;">
    <CodecPanel
      before-label="编码前"
      after-label="编码后"
      encode-text="编码"
      decode-text="解码"
      :rows="6"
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
          <mdui-menu-item value="1">&#____;</mdui-menu-item>
        </mdui-select>
        <mdui-tooltip content="默认只编码非ASCII字符">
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

    <mdui-card style="width: 100%; padding: 16px;">
      <strong style="display: block; margin-bottom: 8px;">字符码点检视</strong>
      <mdui-text-field
        label="输入任意字符或 Emoji 查看码点与编码"
        :value="inspectText"
        @input="inspectText = ($event.target as HTMLInputElement).value"
      ></mdui-text-field>
      <div v-if="inspected.truncated" style="margin-top: 6px; opacity: 0.7; font-size: 0.85rem;">
        仅展示前 60 个字符
      </div>
      <div style="overflow-x: auto; margin-top: 10px;">
        <table class="unicode-table" v-if="inspected.chars.length > 0">
          <thead>
            <tr>
              <th>字符</th>
              <th>码点</th>
              <th>UTF-8 (Hex)</th>
              <th>UTF-16 (Hex)</th>
              <th>JS 转义</th>
              <th>HTML 实体</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, idx) in inspected.chars" :key="idx">
              <td>{{ item.char }}</td>
              <td class="click-cell" @click="copyContent(item.codePoint)">{{ item.codePoint }}</td>
              <td class="click-cell" @click="copyContent(item.utf8Hex)">{{ item.utf8Hex }}</td>
              <td class="click-cell" @click="copyContent(item.utf16Hex)">{{ item.utf16Hex }}</td>
              <td class="click-cell" @click="copyContent(item.jsEscape)">{{ item.jsEscape }}</td>
              <td class="click-cell" @click="copyContent(item.htmlHex)">{{ item.htmlHex }} / {{ item.htmlDec }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </mdui-card>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import CodecPanel from '@/components/CodecPanel.vue'
import { decodeUnicode, encodeUnicode, inspectUnicodeChars } from '@/core/codec'
import { copyContent } from '@/utils/browser'

const initialBefore = `The universe said I love you,and because you are love\n宇宙说我爱你，因为你就是爱`
const type = ref<0 | 1>(0)
const decimal = ref(false)
const allcode = ref(false)
const inspectText = ref('Fox🦊工具')
const inspected = computed(() => inspectUnicodeChars(inspectText.value, 60))
</script>

<style scoped>
.unicode-table {
  width: 100%;
  border-collapse: collapse;
  font-family: monospace;
  font-size: 0.88rem;
}

.unicode-table th,
.unicode-table td {
  border-bottom: 1px solid rgba(var(--mdui-color-outline-variant), 0.6);
  padding: 6px 8px;
  text-align: left;
  white-space: nowrap;
}
</style>
ite-space: nowrap;
}

.click-cell {
  cursor: pointer;
}
</style>
