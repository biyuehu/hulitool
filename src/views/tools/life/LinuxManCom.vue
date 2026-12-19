<template>
  <div class="linuxman-page">
    <mdui-card class="panel-card">
      <div class="search-row">
        <mdui-text-field
          class="search-input"
          label="搜索 Linux 命令"
          placeholder="输入命令名或说明关键词，如 ls / chmod / 压缩"
          :value="query"
          @input="query = ($event.target as HTMLInputElement).value"
        ></mdui-text-field>
        <mdui-button variant="outlined" :disabled="indexLoading" @click="loadIndex(true)">刷新索引</mdui-button>
      </div>
      <div class="flex-wrap-row meta-row">
        <mdui-chip v-if="indexLoading">正在加载命令索引...</mdui-chip>
        <mdui-chip v-else>已加载 {{ entries.length }} 个命令</mdui-chip>
        <mdui-chip v-if="!query.trim()">常用命令推荐 {{ visibleEntries.length }} 个</mdui-chip>
        <mdui-chip v-else>匹配结果 {{ matchedEntries.length }} 个</mdui-chip>
      </div>
      <div v-if="indexError" class="error-text">{{ indexError }}</div>
    </mdui-card>

    <mdui-card v-if="selectedName" class="panel-card detail-card">
      <div class="detail-header">
        <div class="detail-title-wrap">
          <strong class="detail-title">{{ selectedName }}</strong>
          <span class="detail-subtitle">Linux 命令手册</span>
        </div>
        <div class="flex-wrap-row">
          <mdui-button variant="tonal" @click="copyCommand(selectedName)">复制命令</mdui-button>
          <mdui-button variant="text" @click="closeDoc">关闭</mdui-button>
        </div>
      </div>
      <div v-if="docLoading" class="status-hint">正在加载 {{ selectedName }} 手册...</div>
      <div v-else-if="docError" class="error-text">{{ docError }}</div>
      <div v-else class="markdown-body" v-html="docHtml"></div>
    </mdui-card>

    <mdui-card v-if="visibleEntries.length > 0" class="panel-card">
      <div class="list-header">
        <span>{{ query.trim() ? '查询结果' : '常用命令' }}</span>
        <span v-if="matchedEntries.length > visibleEntries.length" class="truncate-hint">
          仅展示前 {{ visibleEntries.length }} 项，请输入更精确关键词
        </span>
      </div>
      <div class="cmd-grid">
        <button
          v-for="item in visibleEntries"
          :key="item.name"
          type="button"
          class="cmd-item"
          :class="{ active: selectedName === item.name }"
          @click="openDoc(item.name)"
        >
          <span class="cmd-name">{{ item.name }}</span>
          <span class="cmd-desc">{{ item.description }}</span>
        </button>
      </div>
    </mdui-card>
    <mdui-card v-else-if="!indexLoading && entries.length > 0" class="panel-card status-hint">
      未找到与 "{{ query }}" 匹配的 Linux 命令
    </mdui-card>
  </div>
</template>

<script setup lang="ts">
import { snackbar } from 'mdui'
import { computed, onMounted, ref } from 'vue'
import {
  getLinuxManDocUrls,
  LINUXMAN_INDEX_URLS,
  type LinuxCommandEntry,
  parseLinuxCommandIndex,
  renderLinuxManMarkdown,
  searchLinuxCommands,
} from '@/core/linuxman'

const STORAGE_KEY = 'romitool_linuxman_index_v1'
const CACHE_TTL_MS = 24 * 60 * 60 * 1000
const MAX_RESULTS = 80

const query = ref('')
const entries = ref<LinuxCommandEntry[]>([])
const indexLoading = ref(false)
const indexError = ref('')

const selectedName = ref('')
const docHtml = ref('')
const docLoading = ref(false)
const docError = ref('')
const docCache = new Map<string, string>()

const matchedEntries = computed(() => searchLinuxCommands(entries.value, query.value))
const visibleEntries = computed(() => matchedEntries.value.slice(0, MAX_RESULTS))

const fetchFirstOk = async (urls: string[]): Promise<string> => {
  for (const url of urls) {
    try {
      const res = await fetch(url)
      if (res.ok) return await res.text()
    } catch {
      // Try next mirror URL
    }
  }
  throw new Error('All CDN mirrors failed')
}

const readCachedIndex = (): string => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return ''
    const parsed = JSON.parse(raw) as { updatedAt?: number; data?: string }
    if (typeof parsed.updatedAt === 'number' && typeof parsed.data === 'string') {
      if (Date.now() - parsed.updatedAt < CACHE_TTL_MS) return parsed.data
    }
  } catch {
    // Ignore corrupted cache
  }
  return ''
}

const loadIndex = async (forceRefresh: boolean): Promise<void> => {
  indexLoading.value = true
  indexError.value = ''
  try {
    const cached = forceRefresh ? '' : readCachedIndex()
    if (cached) {
      entries.value = parseLinuxCommandIndex(cached)
      return
    }
    const raw = await fetchFirstOk(LINUXMAN_INDEX_URLS)
    entries.value = parseLinuxCommandIndex(raw)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ updatedAt: Date.now(), data: raw }))
    } catch {
      // Ignore storage quota errors
    }
  } catch {
    if (entries.value.length === 0) indexError.value = '命令索引加载失败，请检查网络后重试'
    else snackbar({ message: '刷新索引失败，已保留当前缓存' })
  } finally {
    indexLoading.value = false
  }
}

const openDoc = async (name: string): Promise<void> => {
  selectedName.value = name
  docError.value = ''
  const cached = docCache.get(name)
  if (cached !== void 0) {
    docHtml.value = cached
    return
  }
  docLoading.value = true
  docHtml.value = ''
  try {
    const md = await fetchFirstOk(getLinuxManDocUrls(name))
    const rendered = renderLinuxManMarkdown(md)
    docCache.set(name, rendered)
    if (selectedName.value === name) docHtml.value = rendered
  } catch {
    if (selectedName.value === name) docError.value = `加载 ${name} 手册失败，请稍后重试`
  } finally {
    if (selectedName.value === name) docLoading.value = false
  }
}

const closeDoc = (): void => {
  selectedName.value = ''
  docHtml.value = ''
  docError.value = ''
}

const copyCommand = async (name: string): Promise<void> => {
  await navigator.clipboard.writeText(name)
  snackbar({ message: `已复制命令 ${name}` })
}

onMounted(() => {
  void loadIndex(false)
})
</script>

<style scoped>
.linuxman-page {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.panel-card {
  width: 100%;
  padding: 16px;
}

.search-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.search-input {
  flex: 1 1 260px;
}

.meta-row {
  margin-top: 10px;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  font-weight: 600;
}

.truncate-hint {
  font-size: 12px;
  font-weight: 400;
  opacity: 0.72;
}

.cmd-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 8px;
}

.cmd-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  text-align: left;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid rgba(var(--mdui-color-outline-variant), 0.55);
  background: transparent;
  color: inherit;
  cursor: pointer;
  transition:
    border-color 0.15s ease,
    background-color 0.15s ease;
}

.cmd-item:hover,
.cmd-item.active {
  border-color: rgb(var(--mdui-color-primary));
  background: rgba(var(--mdui-color-primary), 0.08);
}

.cmd-name {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-weight: 700;
  font-size: 15px;
  color: rgb(var(--mdui-color-primary));
}

.cmd-desc {
  font-size: 13px;
  opacity: 0.85;
  line-height: 1.4;
}

.detail-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(var(--mdui-color-outline-variant), 0.5);
  margin-bottom: 12px;
}

.detail-title-wrap {
  display: flex;
  align-items: baseline;
  gap: 10px;
}

.detail-title {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 20px;
}

.detail-subtitle {
  font-size: 12px;
  opacity: 0.7;
}

.status-hint {
  padding: 16px 0;
  opacity: 0.75;
}

.error-text {
  margin-top: 8px;
  color: rgb(var(--mdui-color-error));
  font-size: 13px;
}

.markdown-body :deep(h1),
.markdown-body :deep(h2),
.markdown-body :deep(h3),
.markdown-body :deep(h4) {
  margin: 14px 0 8px;
  line-height: 1.35;
}

.markdown-body :deep(h1) {
  font-size: 20px;
}

.markdown-body :deep(h2) {
  font-size: 17px;
}

.markdown-body :deep(h3) {
  font-size: 15px;
}

.markdown-body :deep(p),
.markdown-body :deep(ul),
.markdown-body :deep(ol) {
  margin: 8px 0;
  line-height: 1.6;
}

.markdown-body :deep(ul),
.markdown-body :deep(ol) {
  padding-left: 20px;
}

.markdown-body :deep(blockquote) {
  margin: 8px 0;
  padding: 6px 12px;
  border-left: 3px solid rgb(var(--mdui-color-primary));
  background: rgba(var(--mdui-color-surface-variant), 0.25);
}

.markdown-body :deep(.md-pre) {
  margin: 10px 0;
  padding: 12px;
  border-radius: 8px;
  overflow-x: auto;
  background: rgba(var(--mdui-color-surface-variant), 0.35);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 13px;
  line-height: 1.5;
}

.markdown-body :deep(.md-inline-code) {
  padding: 1px 5px;
  border-radius: 4px;
  background: rgba(var(--mdui-color-surface-variant), 0.4);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.9em;
}
</style>
