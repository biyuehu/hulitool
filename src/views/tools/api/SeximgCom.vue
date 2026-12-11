<template>
  <div class="tool-stack">
    <mdui-card class="panel-card">
      <div class="toolbar-row">
        <mdui-text-field
          label="标签筛选（可选，多个用 | 分隔）"
          icon="sell"
          :value="tag"
          class="tag-field"
          @input="tag = ($event.target as HTMLInputElement).value"
          @keyup.enter="load()"
        ></mdui-text-field>

        <mdui-tooltip content="首冲伤身哦~">
          <mdui-button variant="filled" icon="refresh" :loading="loading" @click="load()">再来一张</mdui-button>
        </mdui-tooltip>
      </div>

      <template v-if="currentItem">
        <div class="meta-summary">
          <div class="meta-line">
            <span><strong>画师：</strong>{{ currentItem.author }}</span>
            <span class="meta-muted">UID: {{ currentItem.uid }}</span>
            <span class="meta-muted">PID: {{ currentItem.pid }}</span>
          </div>
          <div class="artwork-title">{{ currentItem.title }}</div>
          <div v-if="currentItem.tags.length > 0" class="tags-row">
            <mdui-chip v-for="itemTag in currentItem.tags" :key="itemTag" class="tag-chip">{{ itemTag }}</mdui-chip>
          </div>
        </div>

        <div class="artwork-stage">
          <a target="_blank" :href="currentItem.url" class="artwork-link">
            <img :src="currentItem.url" :alt="currentItem.title || '随机插画'" class="artwork-img">
          </a>
        </div>

        <div class="footer-note">
          <span>演示图片均为非 R18</span>
          <mdui-button size="small" variant="text" icon="open_in_new" :href="currentItem.url" target="_blank">
            查看原图
          </mdui-button>
        </div>
      </template>
    </mdui-card>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { getSeximg, type SeximgData } from '@/api'
import { useAsyncTask } from '@/composables/useAsyncTask'

const { loading, run } = useAsyncTask()
const data = ref<SeximgData>([])
const tag = ref('')

const currentItem = computed(() => (data.value.length > 0 ? data.value[0] : null))

const load = async (): Promise<void> => {
  const trimmedTag = tag.value.trim()
  const res = await run(() => getSeximg(trimmedTag ? { tag: trimmedTag } : {}))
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
  padding: 18px;
}

.toolbar-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  justify-content: space-between;
}

.tag-field {
  flex: 1 1 240px;
}

.meta-summary {
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid rgba(var(--mdui-color-outline-variant), 0.45);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.meta-line {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  font-size: 0.9rem;
}

.meta-muted {
  font-family: monospace;
  font-size: 0.82rem;
  opacity: 0.72;
}

.artwork-title {
  font-size: 1rem;
  font-weight: 600;
  word-break: break-word;
}

.tags-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tag-chip {
  height: auto;
}

.artwork-stage {
  margin-top: 14px;
  padding: 12px;
  border-radius: 12px;
  background: rgba(var(--mdui-color-surface-variant), 0.28);
  display: flex;
  justify-content: center;
}

.artwork-link {
  display: inline-block;
  max-width: 100%;
}

.artwork-img {
  display: block;
  max-width: 100%;
  max-height: 620px;
  border-radius: 8px;
  object-fit: contain;
}

.footer-note {
  margin-top: 12px;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  font-size: 0.84rem;
  opacity: 0.78;
}
</style>
