<template>
  <div id="main" class="home-shell">
    <section class="hero-card">
      <div class="hero-copy">
        <span class="hero-badge">PURE FRONTEND WORKBENCH · {{ totalTools }} TOOLS</span>
        <h1 class="hero-title">欢迎来到 <span>FoxTool*</span> 工具箱</h1>
        <p class="hero-subtitle">
          纯本地与轻量在线工具集合，涵盖代码文本、编码安全、图片媒体、生活效率与兴趣实验室，打开即用。
        </p>
      </div>

      <div class="hero-actions">
        <mdui-button variant="filled" icon="explore" @click="router.push(firstToolPath)"> 进入工具台 </mdui-button>
        <mdui-button
          variant="tonal"
          icon="attach_money"
          href="https://biyuehu.github.io"
          target="_blank"
          rel="noopener noreferrer"
        >
          打赏一下
        </mdui-button>
        <mdui-button variant="outlined" icon="info_outline" @click="router.push('/about')"> 关于项目 </mdui-button>
      </div>
    </section>

    <section class="filter-bar">
      <label class="search-box">
        <mdui-icon name="search" class="search-icon"></mdui-icon>
        <input
          v-model.trim="keyword"
          type="search"
          class="search-input"
          placeholder="搜索工具名称或功能描述（如 JSON、Base64、正则、假名、乐理）..."
        >
        <button v-if="keyword" type="button" class="clear-btn" aria-label="清空搜索" @click="keyword = ''">
          <mdui-icon name="close"></mdui-icon>
        </button>
      </label>

      <div class="group-pills" role="tablist" aria-label="工具分类">
        <button
          type="button"
          class="group-pill"
          :class="{ active: activeGroup === 'ALL' }"
          @click="activeGroup = 'ALL'"
        >
          全部 ({{ totalTools }})
        </button>
        <button
          v-for="group in toolGroups"
          :key="group.name"
          type="button"
          class="group-pill"
          :class="{ active: activeGroup === group.name }"
          @click="activeGroup = group.name"
        >
          {{ group.name }} ({{ group.items.length }})
        </button>
      </div>
    </section>

    <template v-if="filteredGroups.length > 0">
      <section v-for="group in filteredGroups" :key="group.name" class="group-section">
        <div class="group-header">
          <div class="group-title-wrap">
            <mdui-icon :name="group.icon" class="group-icon"></mdui-icon>
            <h2 class="group-title">{{ group.name }}</h2>
          </div>
          <span class="group-count">{{ group.items.length }} 项</span>
        </div>

        <div class="tool-grid">
          <button
            v-for="item in group.items"
            :key="resolveItemPath(item.path, item.meta.page)"
            type="button"
            class="tool-card"
            @click="router.push(resolveItemPath(item.path, item.meta.page))"
          >
            <div class="tool-card-top">
              <span class="tool-icon-box" aria-hidden="true">
                <span v-if="isSvgIcon(item.meta.icon)" v-html="item.meta.icon"></span>
                <mdui-icon v-else :name="item.meta.icon || group.icon"></mdui-icon>
              </span>
              <span v-if="item.meta.page" class="tool-tag">独立页</span>
              <mdui-icon v-else name="arrow_forward" class="tool-arrow"></mdui-icon>
            </div>
            <div class="tool-name">{{ item.meta.name }}</div>
            <p class="tool-descr">{{ item.meta.descr || group.name }}</p>
          </button>
        </div>
      </section>
    </template>

    <section v-else class="empty-state">
      <mdui-icon name="search_off" class="empty-icon"></mdui-icon>
      <p class="empty-title">没有找到匹配“{{ keyword }}”的工具</p>
      <mdui-button variant="tonal" @click="resetFilters">重置筛选条件</mdui-button>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { toolGroups, toolRoutes } from '@/router/toolRoutes'

const router = useRouter()
const keyword = ref('')
const activeGroup = ref<string>('ALL')

const totalTools = toolRoutes.length
const firstToolPath = computed(() => {
  const first = toolRoutes.find((r) => !r.meta.page) ?? toolRoutes[0]
  return first ? resolveItemPath(first.path, first.meta.page) : '/tool/html'
})

function resolveItemPath(path: string, isStandalone?: boolean): string {
  const normalized = path.replace(/^\/+/, '')
  return isStandalone ? `/page/${normalized}` : `/tool/${normalized}`
}

function isSvgIcon(icon?: string): boolean {
  return Boolean(icon?.trim().startsWith('<svg'))
}

function resetFilters() {
  keyword.value = ''
  activeGroup.value = 'ALL'
}

const filteredGroups = computed(() => {
  const q = keyword.value.trim().toLowerCase()
  return toolGroups
    .filter((group) => activeGroup.value === 'ALL' || group.name === activeGroup.value)
    .map((group) => {
      if (!q) return group
      const matchedItems = group.items.filter((item) => {
        const name = item.meta.name.toLowerCase()
        const descr = (item.meta.descr ?? '').toLowerCase()
        const path = item.path.toLowerCase()
        return name.includes(q) || descr.includes(q) || path.includes(q) || group.name.toLowerCase().includes(q)
      })
      return { ...group, items: matchedItems }
    })
    .filter((group) => group.items.length > 0)
})
</script>

<style scoped>
.home-shell {
  max-width: 1120px;
  margin: 0 auto;
  padding: 28px 20px 64px;
}

.hero-card {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 28px 32px;
  border-radius: 24px;
  background: color-mix(in srgb, var(--mdui-color-surface-container-low, #f7f9fc) 84%, transparent);
  backdrop-filter: blur(12px);
  border: 1px solid color-mix(in srgb, var(--mdui-color-outline-variant, #c4c6d0) 48%, transparent);
  box-shadow: 0 12px 32px -16px color-mix(in srgb, var(--mdui-color-shadow, #000) 18%, transparent);
}

.hero-copy {
  max-width: 640px;
}

.hero-badge {
  display: inline-block;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  padding: 4px 10px;
  border-radius: 999px;
  color: var(--mdui-color-primary, #0061a4);
  background: color-mix(in srgb, var(--mdui-color-primary-container, #d1e4ff) 75%, transparent);
}

.hero-title {
  margin: 12px 0 8px;
  font-size: clamp(1.75rem, 3vw, 2.35rem);
  line-height: 1.2;
  font-weight: 700;
  color: var(--mdui-color-on-surface, #1a1c1e);
}

.hero-title span {
  color: aquamarine;
  text-shadow: 0 1px 12px color-mix(in srgb, aquamarine 35%, transparent);
}

.hero-subtitle {
  margin: 0;
  font-size: 0.96rem;
  line-height: 1.65;
  color: var(--mdui-color-on-surface-variant, #43474e);
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.filter-bar {
  margin-top: 22px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  border-radius: 16px;
  background: color-mix(in srgb, var(--mdui-color-surface-container, #eef1f6) 86%, transparent);
  border: 1px solid color-mix(in srgb, var(--mdui-color-outline-variant, #c4c6d0) 55%, transparent);
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

.search-box:focus-within {
  border-color: var(--mdui-color-primary, #0061a4);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--mdui-color-primary, #0061a4) 16%, transparent);
}

.search-icon {
  color: var(--mdui-color-on-surface-variant, #43474e);
  font-size: 20px;
}

.search-input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  font-size: 0.95rem;
  color: var(--mdui-color-on-surface, #1a1c1e);
}

.clear-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0;
  background: transparent;
  color: var(--mdui-color-on-surface-variant, #43474e);
  cursor: pointer;
  border-radius: 50%;
  padding: 4px;
}

.clear-btn:hover {
  background: color-mix(in srgb, var(--mdui-color-on-surface, #1a1c1e) 8%, transparent);
}

.group-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.group-pill {
  border: 1px solid color-mix(in srgb, var(--mdui-color-outline-variant, #c4c6d0) 60%, transparent);
  background: color-mix(in srgb, var(--mdui-color-surface-container-low, #f7f9fc) 78%, transparent);
  color: var(--mdui-color-on-surface-variant, #43474e);
  border-radius: 999px;
  padding: 6px 14px;
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  transition:
    background-color 0.18s ease,
    border-color 0.18s ease,
    color 0.18s ease;
}

.group-pill:hover {
  border-color: var(--mdui-color-primary, #0061a4);
  color: var(--mdui-color-primary, #0061a4);
}

.group-pill.active {
  background: var(--mdui-color-primary, #0061a4);
  border-color: var(--mdui-color-primary, #0061a4);
  color: var(--mdui-color-on-primary, #ffffff);
}

.group-section {
  margin-top: 28px;
}

.group-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  padding-bottom: 6px;
  border-bottom: 1px solid color-mix(in srgb, var(--mdui-color-outline-variant, #c4c6d0) 40%, transparent);
}

.group-title-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
}

.group-icon {
  color: var(--mdui-color-primary, #0061a4);
  font-size: 20px;
}

.group-title {
  margin: 0;
  font-size: 1.08rem;
  font-weight: 600;
  color: var(--mdui-color-on-surface, #1a1c1e);
}

.group-count {
  font-size: 0.8rem;
  color: var(--mdui-color-on-surface-variant, #43474e);
}

.tool-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
  gap: 12px;
}

.tool-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
  padding: 16px;
  border-radius: 18px;
  border: 1px solid color-mix(in srgb, var(--mdui-color-outline-variant, #c4c6d0) 48%, transparent);
  background: color-mix(in srgb, var(--mdui-color-surface-container-low, #f7f9fc) 82%, transparent);
  backdrop-filter: blur(8px);
  cursor: pointer;
  transition:
    transform 0.16s ease,
    border-color 0.16s ease,
    box-shadow 0.16s ease;
}

.tool-card:hover {
  transform: translateY(-2px);
  border-color: color-mix(in srgb, var(--mdui-color-primary, #0061a4) 55%, transparent);
  box-shadow: 0 10px 24px -14px color-mix(in srgb, var(--mdui-color-shadow, #000) 24%, transparent);
}

.tool-card-top {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.tool-icon-box {
  width: 36px;
  height: 36px;
  border-radius: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--mdui-color-primary, #0061a4);
  background: color-mix(in srgb, var(--mdui-color-primary-container, #d1e4ff) 65%, transparent);
  font-size: 18px;
}

.tool-tag {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 999px;
  color: var(--mdui-color-secondary, #525f70);
  background: color-mix(in srgb, var(--mdui-color-secondary-container, #d6e3f7) 75%, transparent);
}

.tool-arrow {
  font-size: 17px;
  color: var(--mdui-color-on-surface-variant, #43474e);
  opacity: 0.65;
  transition:
    transform 0.16s ease,
    opacity 0.16s ease;
}

.tool-card:hover .tool-arrow {
  transform: translateX(2px);
  opacity: 1;
  color: var(--mdui-color-primary, #0061a4);
}

.tool-name {
  font-size: 0.98rem;
  font-weight: 600;
  color: var(--mdui-color-on-surface, #1a1c1e);
  margin-bottom: 4px;
}

.tool-descr {
  margin: 0;
  font-size: 0.82rem;
  line-height: 1.45;
  color: var(--mdui-color-on-surface-variant, #43474e);
}

.empty-state {
  margin-top: 36px;
  padding: 40px 20px;
  border-radius: 20px;
  text-align: center;
  background: color-mix(in srgb, var(--mdui-color-surface-container-low, #f7f9fc) 75%, transparent);
  border: 1px dashed color-mix(in srgb, var(--mdui-color-outline-variant, #c4c6d0) 65%, transparent);
}

.empty-icon {
  font-size: 36px;
  color: var(--mdui-color-on-surface-variant, #43474e);
}

.empty-title {
  margin: 10px 0 16px;
  font-size: 0.95rem;
  color: var(--mdui-color-on-surface-variant, #43474e);
}

@media (max-width: 640px) {
  .home-shell {
    padding: 18px 14px 48px;
  }

  .hero-card {
    padding: 20px;
    border-radius: 20px;
  }
}
</style>
