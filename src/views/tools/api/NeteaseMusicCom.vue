<template>
  <div class="tool-stack">
    <div class="panel-card">
      <div class="card-header">
        <strong>网易云音乐解析与封面获取</strong>
      </div>

      <div class="search-row">
        <mdui-text-field
          label="歌名 / 歌曲 ID / 单曲链接"
          placeholder="例如 晴天、186016 或 https://music.163.com/#/song?id=186016"
          icon="music_note"
          :value="input"
          class="query-field"
          @input="input = ($event.target as HTMLInputElement).value"
          @keyup.enter="submitQuery"
        ></mdui-text-field>
        <mdui-button variant="filled" icon="search" :loading="loading" @click="submitQuery">搜索 / 解析</mdui-button>
      </div>
    </div>

    <mdui-card v-if="selectedTrack" variant="outlined" class="result-card">
      <div class="track-hero">
        <img v-if="selectedTrack.pic" :src="selectedTrack.pic" :alt="selectedTrack.name" class="track-cover">
        <div class="track-info">
          <strong class="track-name">{{ selectedTrack.name }}</strong>
          <span class="track-artist">
            {{ selectedTrack.artists.join(' / ') }} · 《{{ selectedTrack.album }}》 · ID {{ selectedTrack.id }}
          </span>
          <audio :src="selectedTrack.audioUrl" controls class="audio-player">
            <track kind="captions">
          </audio>
          <div class="action-group">
            <mdui-button
              v-if="selectedTrack.pic"
              size="small"
              variant="tonal"
              icon="content_copy"
              @click="copyContent(selectedTrack.pic)"
            >
              复制封面链接
            </mdui-button>
            <mdui-button
              size="small"
              variant="outlined"
              icon="content_copy"
              @click="copyContent(selectedTrack.audioUrl)"
            >
              复制音频链接
            </mdui-button>
            <mdui-button
              v-if="selectedTrack.pic"
              size="small"
              variant="text"
              icon="open_in_new"
              :href="selectedTrack.pic"
              target="_blank"
            >
              封面原图
            </mdui-button>
            <mdui-button size="small" variant="text" icon="lyrics" :loading="lyricLoading" @click="toggleLyric">
              {{ showLyric ? '收起歌词' : '查看歌词' }}
            </mdui-button>
          </div>
        </div>
      </div>

      <div v-if="showLyric" class="lyric-box">
        <div class="lyric-header">
          <strong>歌词</strong>
          <mdui-button v-if="lyric" size="small" variant="text" icon="content_copy" @click="copyContent(lyric)">
            复制歌词
          </mdui-button>
        </div>
        <pre class="lyric-text">{{ lyric || '暂无歌词' }}</pre>
      </div>
    </mdui-card>

    <mdui-card v-if="searchResults.length > 0" variant="outlined" class="result-card">
      <div class="list-header">
        <strong>搜索结果（{{ searchResults.length }} 首，点击查看具体信息）</strong>
      </div>
      <div class="playlist-grid">
        <button
          v-for="item in searchResults"
          :key="item.id"
          type="button"
          class="playlist-item"
          :class="{ active: selectedTrack !== null && selectedTrack.id === item.id }"
          @click="selectTrack(item)"
        >
          <img v-if="item.pic" :src="`${item.pic}?param=120y120`" :alt="item.name" class="thumb-cover">
          <div class="item-meta">
            <span class="item-name">{{ item.name }}</span>
            <span class="item-artist">{{ item.artists.join(' / ') }} · {{ item.album }}</span>
          </div>
        </button>
      </div>
    </mdui-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useAsyncTask } from '@/composables/useAsyncTask'
import {
  fetchNeteaseLyric,
  fetchNeteaseSongById,
  type NeteaseTrack,
  parseNeteaseQuery,
  searchNeteaseSongs,
} from '@/core/mediaCover'
import { copyContent, tipError } from '@/utils/browser'

const { loading, run } = useAsyncTask()
const input = ref('晴天')
const searchResults = ref<NeteaseTrack[]>([])
const selectedTrack = ref<NeteaseTrack | null>(null)
const showLyric = ref(false)
const lyric = ref('')
const lyricLoading = ref(false)

const selectTrack = (track: NeteaseTrack): void => {
  selectedTrack.value = track
  showLyric.value = false
  lyric.value = ''
}

const toggleLyric = async (): Promise<void> => {
  if (!selectedTrack.value) return
  if (showLyric.value) {
    showLyric.value = false
    return
  }
  showLyric.value = true
  if (lyric.value) return
  lyricLoading.value = true
  try {
    lyric.value = await fetchNeteaseLyric(selectedTrack.value.id)
  } finally {
    lyricLoading.value = false
  }
}

const submitQuery = async (): Promise<void> => {
  const parsed = parseNeteaseQuery(input.value)
  if (!parsed) {
    tipError('请输入歌名、歌曲 ID 或网易云单曲链接')
    return
  }
  showLyric.value = false
  lyric.value = ''
  if (parsed.kind === 'id') {
    const res = await run(() => fetchNeteaseSongById(parsed.id))
    if (res && res.length > 0) {
      searchResults.value = []
      selectedTrack.value = res[0]
    } else if (res) {
      tipError('未查询到该歌曲')
    }
    return
  }
  const res = await run(() => searchNeteaseSongs(parsed.keyword))
  if (res && res.length > 0) {
    searchResults.value = res
    selectedTrack.value = null
  } else if (res) {
    tipError('未搜索到相关歌曲')
  }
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

.track-hero {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: center;
}

.track-cover {
  width: 160px;
  height: 160px;
  border-radius: 10px;
  object-fit: cover;
  flex-shrink: 0;
}

.track-info {
  flex: 1 1 260px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.track-name {
  font-size: 18px;
}

.track-artist {
  font-size: 14px;
  opacity: 0.78;
}

.audio-player {
  width: 100%;
  max-width: 420px;
}

.action-group {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.lyric-box {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid rgba(var(--mdui-color-outline-variant), 0.5);
}

.lyric-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.lyric-text {
  margin: 0;
  max-height: 240px;
  overflow-y: auto;
  font-size: 13px;
  line-height: 1.6;
  white-space: pre-wrap;
  opacity: 0.85;
}

.list-header {
  margin-bottom: 10px;
}

.playlist-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
  gap: 8px;
  max-height: 400px;
  overflow-y: auto;
}

.playlist-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px;
  border-radius: 8px;
  border: 1px solid rgba(var(--mdui-color-outline-variant), 0.5);
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
}

.playlist-item:hover,
.playlist-item.active {
  border-color: rgb(var(--mdui-color-primary));
  background: rgba(var(--mdui-color-primary), 0.08);
}

.thumb-cover {
  width: 44px;
  height: 44px;
  border-radius: 6px;
  object-fit: cover;
  flex-shrink: 0;
}

.item-meta {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.item-name {
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.item-artist {
  font-size: 12px;
  opacity: 0.72;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
