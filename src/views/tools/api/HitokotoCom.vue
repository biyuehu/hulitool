<template>
  <div class="tool-stack">
    <mdui-card class="panel-card">
      <div class="quote-header">
        <span class="type-badge">{{ currentTypeLabel }}</span>
        <mdui-button v-if="data" size="small" variant="text" icon="content_copy" @click="copyContent(formattedQuote)">
          复制句子
        </mdui-button>
      </div>

      <div v-if="data" class="quote-body">
        <blockquote class="quote-text">{{ data.msg }}</blockquote>
        <div v-if="sourceLabel" class="quote-source">{{ sourceLabel }}</div>
      </div>

      <div class="quote-footer">
        <span class="meta-hint">随机一条短句或台词</span>
        <mdui-button variant="filled" icon="refresh" :loading="loading" @click="load()">再来一句</mdui-button>
      </div>
    </mdui-card>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { getHitokoto, type HitokotoData } from '@/api'
import { useAsyncTask } from '@/composables/useAsyncTask'
import { copyContent } from '@/utils/browser'

const HITOKOTO_TYPE_MAP: Record<string, string> = {
  1: '动漫',
  2: '游戏',
  3: '文学',
  4: '哲学',
  5: '歌词',
  6: '诗词',
  7: '网络',
  8: '名句',
  9: '影视',
  10: '其它',
}

const { loading, run } = useAsyncTask()
const data = ref<HitokotoData | null>(null)

const currentTypeLabel = computed(() => {
  if (!data.value) return '一言'
  return HITOKOTO_TYPE_MAP[String(data.value.type)] ?? `类型 ${data.value.type}`
})

const sourceLabel = computed(() => {
  if (!data.value) return ''
  const parts = [data.value.fromWho?.trim(), data.value.from?.trim() ? `《${data.value.from.trim()}》` : null].filter(
    Boolean,
  )
  return parts.length > 0 ? `—— ${parts.join(' · ')}` : ''
})

const formattedQuote = computed(() => {
  if (!data.value) return ''
  return sourceLabel.value ? `${data.value.msg}\n${sourceLabel.value}` : data.value.msg
})

const load = async (): Promise<void> => {
  const res = await run(getHitokoto)
  if (res) data.value = res
}

void load()
</script>

<style scoped>
.tool-stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.panel-card {
  width: 100%;
  padding: 20px;
}

.quote-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.type-badge {
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 600;
  background: rgba(var(--mdui-color-primary), 0.14);
  color: rgb(var(--mdui-color-primary));
}

.quote-body {
  margin: 20px 0 18px;
  padding: 18px 20px;
  border-radius: 12px;
  border-left: 3px solid rgb(var(--mdui-color-primary));
  background: rgba(var(--mdui-color-surface-variant), 0.32);
}

.quote-text {
  margin: 0;
  font-size: clamp(1.1rem, 2vw, 1.38rem);
  font-weight: 600;
  line-height: 1.65;
  word-break: break-word;
}

.quote-source {
  margin-top: 12px;
  text-align: right;
  font-size: 0.92rem;
  opacity: 0.82;
}

.quote-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.meta-hint {
  font-size: 0.84rem;
  opacity: 0.72;
}
</style>
