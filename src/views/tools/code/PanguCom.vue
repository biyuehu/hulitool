<template>
  <div class="pangu-page">
    <mdui-text-field
      label="输入待排版文本"
      rows="8"
      :value="inputText"
      @input="inputText = ($event.target as HTMLInputElement).value"
    ></mdui-text-field>

    <div class="flex-wrap-row action-row">
      <mdui-button variant="tonal" @click="copyOutput">复制结果</mdui-button>
      <mdui-button variant="outlined" @click="applyToInput">回填到输入框</mdui-button>
      <mdui-button variant="text" @click="inputText = ''">清空</mdui-button>
      <mdui-chip>新增空格 {{ result.addedSpaces }} 个</mdui-chip>
      <mdui-chip>总字符 {{ result.text.length }}</mdui-chip>
    </div>

    <mdui-text-field label="盘古之白排版结果" rows="8" readonly :value="result.text"></mdui-text-field>
  </div>
</template>

<script setup lang="ts">
import { snackbar } from 'mdui'
import { computed, ref } from 'vue'
import { formatPangu } from '@/core/pangu'

const inputText = ref(
  '为什么你们就是不能加个空格呢？使用Vue3和TypeScript开发Romi Tool，花了$100元买了100%纯棉T恤，请参考(README)文件。',
)
const result = computed(() => formatPangu(inputText.value))

const copyOutput = async (): Promise<void> => {
  if (!result.value.text) return
  await navigator.clipboard.writeText(result.value.text)
  snackbar({ message: '已复制排版结果' })
}

const applyToInput = (): void => {
  inputText.value = result.value.text
}
</script>

<style scoped>
.pangu-page {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.action-row {
  align-items: center;
}
</style>
