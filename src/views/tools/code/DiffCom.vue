<template>
  <div style="display: flex; flex-direction: column; gap: 12px;">
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 12px;">
      <div>
        <div style="font-weight: 600; margin-bottom: 6px;">原文本</div>
        <CodemirrorCom v-model="leftText" lang="text" />
      </div>
      <div>
        <div style="font-weight: 600; margin-bottom: 6px;">新文本</div>
        <CodemirrorCom v-model="rightText" lang="text" />
      </div>
    </div>

    <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px;">
      <mdui-checkbox
        :checked="ignoreWhitespace"
        @change="ignoreWhitespace = ($event.target as HTMLInputElement).checked"
      >
        忽略首尾空白
      </mdui-checkbox>
      <mdui-chip style="color: #2e7d32;">+{{ summary.added }} 新增</mdui-chip>
      <mdui-chip style="color: #c62828;">-{{ summary.removed }} 删除</mdui-chip>
      <mdui-chip>={{ summary.unchanged }} 未变</mdui-chip>
    </div>

    <mdui-card style="width: 100%; padding: 12px; overflow-x: auto;">
      <div class="diff-table">
        <div v-for="(line, idx) in lines" :key="idx" class="diff-row" :class="`diff-${line.type}`">
          <span class="diff-num">{{ line.leftLine ?? '' }}</span>
          <span class="diff-num">{{ line.rightLine ?? '' }}</span>
          <span class="diff-sign">{{ line.type === 'add' ? '+' : line.type === 'remove' ? '-' : ' ' }}</span>
          <span class="diff-text">{{ line.text }}</span>
        </div>
      </div>
    </mdui-card>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import CodemirrorCom from '@/components/CodemirrorCom.vue'
import { diffLines, summarizeDiff } from '@/core/diff'

const leftText = ref('name: romitool\nversion: 1.0.0\nlicense: MIT')
const rightText = ref('name: romitool\nversion: 2.0.0\nlicense: GPL-3.0\nruntime: bun')
const ignoreWhitespace = ref(false)

const lines = computed(() => diffLines(leftText.value, rightText.value, ignoreWhitespace.value))
const summary = computed(() => summarizeDiff(lines.value))
</script>

<style scoped>
.diff-table {
  font-family: monospace;
  font-size: 0.9rem;
  line-height: 1.5;
}

.diff-row {
  display: grid;
  grid-template-columns: 44px 44px 20px 1fr;
  padding: 2px 6px;
  white-space: pre-wrap;
  word-break: break-all;
}

.diff-num {
  opacity: 0.55;
  text-align: right;
  padding-right: 8px;
  user-select: none;
}

.diff-sign {
  user-select: none;
  font-weight: 700;
}

.diff-add {
  background-color: rgba(46, 160, 67, 0.16);
}

.diff-remove {
  background-color: rgba(248, 81, 73, 0.16);
}
</style>
