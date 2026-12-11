<template>
  <div class="tool-stack">
    <mdui-card class="panel-card">
      <div class="filter-bar">
        <mdui-text-field
          label="搜索符号、名称或 Unicode 码点（如 λ、箭头、U+221E）"
          icon="search"
          :value="query"
          class="search-field"
          @input="query = ($event.target as HTMLInputElement).value"
        ></mdui-text-field>
      </div>

      <div class="cat-pills">
        <button
          type="button"
          class="cat-pill"
          :class="{ active: activeCategory === 'ALL' }"
          @click="activeCategory = 'ALL'"
        >
          全部
        </button>
        <button
          v-for="cat in SYMBOL_CATEGORIES"
          :key="cat.id"
          type="button"
          class="cat-pill"
          :class="{ active: activeCategory === cat.id }"
          @click="activeCategory = cat.id"
        >
          {{ cat.label }}
        </button>
      </div>
    </mdui-card>

    <mdui-card class="panel-card">
      <div class="list-header">
        <span>匹配符号：{{ items.length }} 个</span>
        <span v-if="lastCopied" class="copied-badge">已复制 {{ lastCopied }}</span>
      </div>

      <div v-if="items.length > 0" class="symbol-grid">
        <button
          v-for="sym in items"
          :key="`${sym.code}-${sym.char}`"
          type="button"
          class="symbol-btn"
          :title="`${sym.name} (${sym.code})`"
          @click="handleCopy(sym.char)"
        >
          <span class="symbol-glyph">{{ sym.char }}</span>
          <span class="symbol-name">{{ sym.name }}</span>
          <span class="symbol-code">{{ sym.code }}</span>
        </button>
      </div>
      <div v-else class="empty-hint">未找到匹配的特殊符号</div>
    </mdui-card>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { filterSymbols, SYMBOL_CATEGORIES } from '@/core/symbols'
import { copyContent } from '@/utils/browser'

const query = ref('')
const activeCategory = ref('ALL')
const lastCopied = ref('')

const items = computed(() => filterSymbols(query.value, activeCategory.value))

const handleCopy = (char: string): void => {
  copyContent(char)
  lastCopied.value = char
}
</script>

<style scoped>
.tool-stack {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.panel-card {
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.filter-bar {
  display: flex;
  gap: 10px;
}

.search-field {
  flex: 1;
}

.cat-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.cat-pill {
  border: 1px solid rgba(var(--mdui-color-outline-variant), 0.65);
  background: rgba(var(--mdui-color-surface-container-low), 0.72);
  color: rgb(var(--mdui-color-on-surface-variant));
  border-radius: 999px;
  padding: 6px 14px;
  font-size: 0.85rem;
  cursor: pointer;
}

.cat-pill.active {
  background: rgb(var(--mdui-color-primary));
  border-color: rgb(var(--mdui-color-primary));
  color: rgb(var(--mdui-color-on-primary));
}

.list-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.85rem;
  color: rgb(var(--mdui-color-on-surface-variant));
}

.copied-badge {
  color: rgb(var(--mdui-color-primary));
  font-weight: 600;
}

.symbol-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(112px, 1fr));
  gap: 10px;
}

.symbol-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 12px 8px;
  border-radius: 10px;
  border: 1px solid rgba(var(--mdui-color-outline-variant), 0.45);
  background: rgba(var(--mdui-color-surface-container-low), 0.65);
  color: rgb(var(--mdui-color-on-surface));
  cursor: pointer;
}

.symbol-btn:hover {
  border-color: rgb(var(--mdui-color-primary));
}

.symbol-glyph {
  font-size: 1.45rem;
  line-height: 1.2;
}

.symbol-name {
  font-size: 0.76rem;
  color: rgb(var(--mdui-color-on-surface-variant));
  text-align: center;
}

.symbol-code {
  font-size: 0.7rem;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  opacity: 0.7;
}

.empty-hint {
  padding: 28px 12px;
  text-align: center;
  font-size: 0.9rem;
  color: rgb(var(--mdui-color-on-surface-variant));
}
</style>
