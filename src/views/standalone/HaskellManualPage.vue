<template>
  <div class="hg-page">
    <header class="hg-topbar">
      <div class="hg-topbar-left">
        <button type="button" class="hg-icon-btn" aria-label="返回主页" title="返回主页" @click="router.push('/')">
          <mdui-icon name="arrow_back"></mdui-icon>
        </button>
        <div class="hg-brand">
          <span class="hg-brand-title">Haskell 查询手册</span>
          <span class="hg-brand-sub">HOOGLE 实时检索 · 签名反查 · HADDOCK 文档</span>
        </div>
      </div>

      <mdui-button
        size="small"
        variant="outlined"
        icon="open_in_new"
        href="https://hoogle.haskell.org/"
        target="_blank"
      >
        Hoogle 官网
      </mdui-button>
    </header>

    <section class="hg-search-panel">
      <div class="hg-search-row">
        <mdui-text-field
          class="hg-search-input"
          label="搜索函数名、类型签名或 +包名"
          placeholder="例如 fmap、(a -> b) -> f a -> f b 或 +containers Map"
          icon="search"
          :value="query"
          @input="query = ($event.target as HTMLInputElement).value"
          @keyup.enter="runSearch(true)"
        ></mdui-text-field>
        <mdui-button variant="filled" icon="search" :loading="loading" @click="runSearch(true)">查询</mdui-button>
      </div>

      <div class="hg-quick-row">
        <button
          v-for="q in HOOGLE_QUICK_QUERIES"
          :key="q.label"
          type="button"
          class="hg-quick-chip"
          :title="q.hint"
          @click="applyQuickQuery(q.query)"
        >
          <span class="hg-quick-code">{{ q.label }}</span>
          <span class="hg-quick-hint">{{ q.hint }}</span>
        </button>
      </div>
    </section>

    <div class="hg-workspace">
      <aside class="hg-sidebar">
        <div v-if="errorMsg" class="hg-state-card hg-error">{{ errorMsg }}</div>
        <div v-else-if="!loading && entries.length === 0" class="hg-state-card">未查询到匹配的 Hoogle 条目</div>

        <div class="hg-result-list">
          <button
            v-for="(entry, idx) in entries"
            :key="`${entry.url}-${idx}`"
            type="button"
            class="hg-result-item"
            :class="{ active: selectedIndex === idx }"
            @click="selectedIndex = idx"
          >
            <span class="hg-item-sig">{{ entry.signature }}</span>
            <span class="hg-item-meta">
              {{ [entry.packageName, entry.moduleName].filter(Boolean).join(' · ') || entry.kind }}
            </span>
          </button>
        </div>

        <mdui-button v-if="hasMore" variant="tonal" :loading="loadingMore" @click="runSearch(false)">
          加载更多
        </mdui-button>
      </aside>

      <main class="hg-detail">
        <div v-if="loading && entries.length === 0" class="hg-state-card">正在查询 Hoogle...</div>
        <div v-else-if="!selectedEntry" class="hg-state-card">在左侧选择一条结果以查看详细类型签名与 Haddock 文档</div>
        <article v-else class="hg-detail-card">
          <div class="hg-detail-header">
            <code class="hg-detail-sig">{{ selectedEntry.signature }}</code>
            <div class="hg-detail-actions">
              <mdui-button
                size="small"
                variant="tonal"
                icon="content_copy"
                @click="copyContent(selectedEntry.signature)"
              >
                复制签名
              </mdui-button>
              <mdui-button
                v-if="selectedEntry.url"
                size="small"
                variant="outlined"
                icon="open_in_new"
                :href="selectedEntry.url"
                target="_blank"
              >
                Hackage 文档
              </mdui-button>
            </div>
          </div>

          <div class="hg-badge-row">
            <a
              v-if="selectedEntry.packageName"
              :href="selectedEntry.packageUrl || selectedEntry.url"
              target="_blank"
              rel="noopener noreferrer"
              class="hg-meta-link"
            >
              Package: {{ selectedEntry.packageName }}
            </a>
            <a
              v-if="selectedEntry.moduleName"
              :href="selectedEntry.moduleUrl || selectedEntry.url"
              target="_blank"
              rel="noopener noreferrer"
              class="hg-meta-link"
            >
              Module: {{ selectedEntry.moduleName }}
            </a>
            <span class="hg-meta-tag">{{ selectedEntry.kind }}</span>
          </div>

          <div v-if="selectedEntry.docsHtml" class="hg-docs" v-html="selectedEntry.docsHtml"></div>
          <div v-else class="hg-empty-docs">该条目暂无内嵌 Haddock 说明，可点击右上角查看 Hackage 原页。</div>
        </article>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { fetchHoogleEntries, HOOGLE_QUICK_QUERIES, type HoogleEntry } from '@/core/haskellHoogle'
import { copyContent, tipError } from '@/utils/browser'

const PAGE_SIZE = 20

const router = useRouter()
const query = ref('fmap')
const entries = ref<HoogleEntry[]>([])
const selectedIndex = ref(0)
const loading = ref(false)
const loadingMore = ref(false)
const errorMsg = ref('')
const hasMore = ref(false)
const cache = new Map<string, HoogleEntry[]>()

const selectedEntry = computed(() =>
  selectedIndex.value >= 0 && selectedIndex.value < entries.value.length ? entries.value[selectedIndex.value] : null,
)

const runSearch = async (reset: boolean): Promise<void> => {
  const q = query.value.trim()
  if (!q) {
    tipError('请输入函数名、类型签名或关键词')
    return
  }
  const start = reset ? 1 : entries.value.length + 1
  const cacheKey = `${q}::${start}`
  errorMsg.value = ''

  const cached = cache.get(cacheKey)
  if (cached) {
    entries.value = reset ? cached : [...entries.value, ...cached]
    if (reset) selectedIndex.value = 0
    hasMore.value = cached.length === PAGE_SIZE
    return
  }

  if (reset) loading.value = true
  else loadingMore.value = true
  try {
    const res = await fetchHoogleEntries(q, start, PAGE_SIZE)
    cache.set(cacheKey, res)
    entries.value = reset ? res : [...entries.value, ...res]
    if (reset) selectedIndex.value = 0
    hasMore.value = res.length === PAGE_SIZE
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : 'Hoogle 查询失败'
  } finally {
    loading.value = false
    loadingMore.value = false
  }
}

const applyQuickQuery = (q: string): void => {
  query.value = q
  void runSearch(true)
}

onMounted(() => {
  void runSearch(true)
})
</script>

<style scoped>
.hg-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  padding: 16px 20px 28px;
  gap: 14px;
  box-sizing: border-box;
}

.hg-topbar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.hg-topbar-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.hg-icon-btn {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 1px solid rgba(var(--mdui-color-outline-variant), 0.7);
  background: transparent;
  color: inherit;
  display: grid;
  place-items: center;
  cursor: pointer;
}

.hg-brand {
  display: flex;
  flex-direction: column;
}

.hg-brand-title {
  font-size: 18px;
  font-weight: 700;
}

.hg-brand-sub {
  font-size: 12px;
  opacity: 0.72;
}

.hg-search-panel {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px 16px;
  border-radius: 12px;
  border: 1px solid rgba(var(--mdui-color-outline-variant), 0.55);
  background: rgba(var(--mdui-color-surface-container-low), 0.6);
}

.hg-search-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.hg-search-input {
  flex: 1 1 280px;
}

.hg-quick-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.hg-quick-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border-radius: 8px;
  border: 1px solid rgba(var(--mdui-color-outline-variant), 0.6);
  background: transparent;
  color: inherit;
  cursor: pointer;
  font-size: 12px;
}

.hg-quick-chip:hover {
  border-color: rgb(var(--mdui-color-primary));
  background: rgba(var(--mdui-color-primary), 0.08);
}

.hg-quick-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-weight: 600;
  color: rgb(var(--mdui-color-primary));
}

.hg-quick-hint {
  opacity: 0.72;
}

.hg-workspace {
  display: grid;
  grid-template-columns: 340px minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}

@media (max-width: 900px) {
  .hg-workspace {
    grid-template-columns: 1fr;
  }
}

.hg-sidebar {
  display: flex;
  flex-direction: column;
  gap: 10px;
  position: sticky;
  top: 16px;
  max-height: calc(100vh - 32px);
}

.hg-result-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  overflow-y: auto;
  padding-right: 4px;
}

.hg-result-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  text-align: left;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid rgba(var(--mdui-color-outline-variant), 0.5);
  background: transparent;
  color: inherit;
  cursor: pointer;
}

.hg-result-item:hover,
.hg-result-item.active {
  border-color: rgb(var(--mdui-color-primary));
  background: rgba(var(--mdui-color-primary), 0.1);
}

.hg-item-sig {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 13px;
  font-weight: 600;
  word-break: break-word;
}

.hg-item-meta {
  font-size: 12px;
  opacity: 0.7;
}

.hg-detail {
  min-width: 0;
}

.hg-detail-card,
.hg-state-card {
  padding: 18px 20px;
  border-radius: 12px;
  border: 1px solid rgba(var(--mdui-color-outline-variant), 0.55);
  background: rgba(var(--mdui-color-surface-container-low), 0.6);
}

.hg-error {
  color: rgb(var(--mdui-color-error));
}

.hg-detail-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 12px;
}

.hg-detail-sig {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 16px;
  font-weight: 700;
  word-break: break-word;
  color: rgb(var(--mdui-color-primary));
}

.hg-detail-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.hg-badge-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 14px;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(var(--mdui-color-outline-variant), 0.5);
}

.hg-meta-link,
.hg-meta-tag {
  font-size: 12px;
  padding: 3px 9px;
  border-radius: 999px;
  border: 1px solid rgba(var(--mdui-color-outline-variant), 0.65);
  color: inherit;
  text-decoration: none;
}

.hg-meta-link:hover {
  border-color: rgb(var(--mdui-color-primary));
  color: rgb(var(--mdui-color-primary));
}

.hg-empty-docs {
  opacity: 0.75;
  font-size: 14px;
}

.hg-docs {
  line-height: 1.65;
  font-size: 14px;
}

.hg-docs :deep(pre) {
  margin: 10px 0;
  padding: 12px;
  border-radius: 8px;
  overflow-x: auto;
  background: rgba(var(--mdui-color-surface-variant), 0.35);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 13px;
  line-height: 1.5;
}

.hg-docs :deep(tt),
.hg-docs :deep(code) {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.92em;
  padding: 1px 4px;
  border-radius: 4px;
  background: rgba(var(--mdui-color-surface-variant), 0.32);
}

.hg-docs :deep(.hg-ref) {
  color: rgb(var(--mdui-color-primary));
  font-weight: 500;
}

.hg-docs :deep(h4) {
  margin: 14px 0 6px;
  font-size: 15px;
}
</style>
