<template>
  <div class="tool-stack">
    <div class="panel-card">
      <div class="card-header">
        <strong>Bilibili 视频封面获取</strong>
      </div>

      <div class="search-row">
        <mdui-text-field
          label="BV 号 / AV 号 / 视频链接"
          placeholder="例如 BV17x411w7KC 或 https://www.bilibili.com/video/BV17x411w7KC"
          icon="smart_display"
          :value="input"
          class="query-field"
          @input="input = ($event.target as HTMLInputElement).value"
          @keyup.enter="submitQuery"
        ></mdui-text-field>
        <mdui-button variant="filled" icon="search" :loading="loading" @click="submitQuery">获取封面</mdui-button>
      </div>
    </div>

    <mdui-card v-if="data" variant="outlined" class="result-card">
      <div class="result-header">
        <div class="title-block">
          <strong class="video-title">{{ data.title }}</strong>
          <span class="meta-text">UP主：{{ data.author }} · {{ data.bvid }} · av{{ data.aid }}</span>
        </div>
        <div class="action-group">
          <mdui-button size="small" variant="tonal" icon="content_copy" @click="copyContent(data.cover)">
            复制封面链接
          </mdui-button>
          <mdui-button size="small" variant="text" icon="open_in_new" :href="data.cover" target="_blank">
            打开原图
          </mdui-button>
        </div>
      </div>

      <div class="cover-stage">
        <img :src="data.cover" :alt="data.title" referrerpolicy="no-referrer" class="cover-image">
      </div>

      <div v-if="data.desc && data.desc !== '-'" class="desc-text">{{ data.desc }}</div>
    </mdui-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useAsyncTask } from '@/composables/useAsyncTask'
import { type BiliCoverInfo, fetchBiliCover, parseBiliVideoId } from '@/core/mediaCover'
import { copyContent, tipError } from '@/utils/browser'

const { loading, run } = useAsyncTask()
const input = ref('BV17x411w7KC')
const data = ref<BiliCoverInfo | null>(null)

const submitQuery = async (): Promise<void> => {
  const parsed = parseBiliVideoId(input.value)
  if (!parsed) {
    tipError('请输入有效的 BV 号、AV 号或 Bilibili 视频链接')
    return
  }
  const res = await run(() => fetchBiliCover(parsed))
  if (res) data.value = res
}
</script>

<style scoped>
.tool-stack {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.card-header {
  margin-bottom: 12px;
}

.search-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.query-field {
  flex: 1 1 280px;
}

.result-card {
  width: 100%;
  padding: 16px;
}

.result-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 14px;
}

.title-block {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.video-title {
  font-size: 16px;
}

.meta-text {
  font-size: 13px;
  opacity: 0.75;
}

.action-group {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.cover-stage {
  display: flex;
  justify-content: center;
  border-radius: 10px;
  overflow: hidden;
  background: rgba(var(--mdui-color-surface-variant), 0.25);
}

.cover-image {
  max-width: 100%;
  max-height: 460px;
  object-fit: contain;
}

.desc-text {
  margin-top: 12px;
  font-size: 13px;
  line-height: 1.5;
  opacity: 0.8;
  white-space: pre-wrap;
}
</style>
