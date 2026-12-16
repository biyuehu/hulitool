<template>
  <div
    class="tc-page"
    :class="lightMode ? 'tc-light-bg' : 'tc-dark-bg'"
    :style="{ backgroundColor: selectedColor.hex }"
  >
    <div class="tc-grain" aria-hidden="true"></div>

    <header class="tc-topbar">
      <div class="tc-topbar-left">
        <button type="button" class="tc-icon-btn" aria-label="返回主页" title="返回主页" @click="router.push('/')">
          <mdui-icon name="arrow_back"></mdui-icon>
        </button>
        <div class="tc-brand">
          <span class="tc-brand-title">传统色图鉴</span>
          <span class="tc-brand-sub">TRADITIONAL COLORS</span>
        </div>
      </div>

      <div class="tc-topbar-right">
        <div class="tc-dataset-switch">
          <button type="button" class="tc-seg-btn" :class="{ active: dataset === 'cn' }" @click="switchDataset('cn')">
            中国传统色
            <span class="tc-count">{{ CN_TRADITIONAL_COLORS.length }}</span>
          </button>
          <button type="button" class="tc-seg-btn" :class="{ active: dataset === 'jp' }" @click="switchDataset('jp')">
            日本传统色
            <span class="tc-count">{{ JP_TRADITIONAL_COLORS.length }}</span>
          </button>
        </div>

        <button type="button" class="tc-pill-btn" title="随机一色" @click="pickRandomColor">
          <mdui-icon name="shuffle"></mdui-icon>
          <span>随机一色</span>
        </button>
      </div>
    </header>

    <main class="tc-workspace">
      <section class="tc-hero" aria-label="当前颜色详情">
        <div class="tc-hero-head">
          <div class="tc-hero-titles">
            <div class="tc-reading">{{ selectedColor.reading }}</div>
            <h1 class="tc-name">{{ selectedColor.name }}</h1>
            <div v-if="selectedColor.traName" class="tc-tra">繁体：{{ selectedColor.traName }}</div>
          </div>
          <button type="button" class="tc-hex-badge" title="点击复制 HEX" @click="copyContent(selectedColor.hex)">
            <span>{{ selectedColor.hex }}</span>
            <mdui-icon name="content_copy"></mdui-icon>
          </button>
        </div>

        <p v-if="selectedColor.description" class="tc-desc">{{ selectedColor.description }}</p>

        <div class="tc-metrics-grid">
          <div class="tc-metric-card">
            <div class="tc-metric-label">CMYK</div>
            <div class="tc-cmyk-rings">
              <div v-for="ring in cmykRings" :key="ring.label" class="tc-ring-item">
                <svg class="tc-ring-svg" viewBox="0 0 48 48" aria-hidden="true">
                  <circle class="tc-ring-track" cx="24" cy="24" r="19" />
                  <circle
                    class="tc-ring-fill"
                    cx="24"
                    cy="24"
                    r="19"
                    :stroke="ring.stroke"
                    :stroke-dasharray="CIRCUMFERENCE"
                    :stroke-dashoffset="CIRCUMFERENCE * (1 - ring.value / 100)"
                  />
                </svg>
                <span class="tc-ring-val">{{ ring.value }}</span>
                <span class="tc-ring-key">{{ ring.label }}</span>
              </div>
            </div>
          </div>

          <div class="tc-metric-card">
            <div class="tc-metric-label">RGB</div>
            <div class="tc-rgb-bars">
              <div v-for="bar in rgbBars" :key="bar.label" class="tc-bar-row">
                <span class="tc-bar-key">{{ bar.label }}</span>
                <div class="tc-bar-track">
                  <div
                    class="tc-bar-fill"
                    :style="{ width: `${(bar.value / 255) * 100}%`, backgroundColor: bar.fill }"
                  ></div>
                </div>
                <span class="tc-bar-val">{{ bar.value }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="tc-hero-actions">
          <button type="button" class="tc-action-btn" @click="copyContent(selectedColor.name)">复制色名</button>
          <button type="button" class="tc-action-btn" @click="copyContent(`rgb(${selectedColor.rgb.join(', ')})`)">
            复制 RGB
          </button>
          <button type="button" class="tc-action-btn" @click="copyContent(`--color: ${selectedColor.hex};`)">
            复制 CSS
          </button>
        </div>
      </section>

      <section class="tc-browser" aria-label="色彩列表">
        <div class="tc-controls">
          <label class="tc-search">
            <mdui-icon name="search" class="tc-search-icon"></mdui-icon>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="搜索色名、拼音 / 罗马音、HEX、释义…"
              aria-label="搜索传统色"
            >
            <button
              v-if="searchQuery"
              type="button"
              class="tc-clear-btn"
              aria-label="清空搜索"
              @click="searchQuery = ''"
            >
              <mdui-icon name="close"></mdui-icon>
            </button>
          </label>

          <div class="tc-series-bar">
            <button
              v-for="item in COLOR_SERIES_META"
              :key="item.key"
              type="button"
              class="tc-series-chip"
              :class="{ active: activeSeries === item.key }"
              @click="activeSeries = item.key"
            >
              <span class="tc-series-dot" :style="{ background: item.dot }"></span>
              <span>{{ item.label }}</span>
            </button>
          </div>
        </div>

        <div class="tc-result-meta">
          <span>共 {{ filteredColors.length }} 色</span>
          <span v-if="activeSeries !== 'all' || searchQuery">已筛选</span>
        </div>

        <div v-if="filteredColors.length === 0" class="tc-empty">未找到匹配的传统色，试试切换色系或关键词</div>

        <div v-else class="tc-grid">
          <button
            v-for="color in filteredColors"
            :key="color.id"
            type="button"
            class="tc-swatch"
            :class="{ selected: color.id === selectedColor.id }"
            @click="selectedId = color.id"
          >
            <div class="tc-swatch-block" :style="{ backgroundColor: color.hex }">
              <span class="tc-swatch-hex" :class="isLightRgb(color.rgb) ? 'on-light' : 'on-dark'">{{ color.hex }}</span>
            </div>
            <div class="tc-swatch-info">
              <div class="tc-swatch-name">{{ color.name }}</div>
              <div class="tc-swatch-reading">{{ color.reading }}</div>
            </div>
          </button>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  CN_TRADITIONAL_COLORS,
  COLOR_SERIES_META,
  type ColorDatasetKey,
  type ColorSeriesKey,
  filterTraditionalColors,
  isLightRgb,
  JP_TRADITIONAL_COLORS,
  type TraditionalColorItem,
} from '@/core/traditionalColors'
import { copyContent } from '@/utils/browser'

const CIRCUMFERENCE = 2 * Math.PI * 19

const router = useRouter()
const dataset = ref<ColorDatasetKey>('cn')
const activeSeries = ref<ColorSeriesKey>('all')
const searchQuery = ref('')
const selectedId = ref<string>(CN_TRADITIONAL_COLORS[16].id)

const currentDataset = computed<TraditionalColorItem[]>(() =>
  dataset.value === 'cn' ? CN_TRADITIONAL_COLORS : JP_TRADITIONAL_COLORS,
)

const filteredColors = computed<TraditionalColorItem[]>(() =>
  filterTraditionalColors(currentDataset.value, activeSeries.value, searchQuery.value),
)

const selectedColor = computed<TraditionalColorItem>(
  () => currentDataset.value.find((item) => item.id === selectedId.value) ?? currentDataset.value[0],
)

const lightMode = computed<boolean>(() => isLightRgb(selectedColor.value.rgb))

const cmykRings = computed(() => [
  { label: 'C', value: selectedColor.value.cmyk[0], stroke: '#00a8e8' },
  { label: 'M', value: selectedColor.value.cmyk[1], stroke: '#e83e8c' },
  { label: 'Y', value: selectedColor.value.cmyk[2], stroke: '#f0b429' },
  { label: 'K', value: selectedColor.value.cmyk[3], stroke: lightMode.value ? '#2f2d38' : '#e4e0eb' },
])

const rgbBars = computed(() => [
  { label: 'R', value: selectedColor.value.rgb[0], fill: '#ef5350' },
  { label: 'G', value: selectedColor.value.rgb[1], fill: '#66bb6a' },
  { label: 'B', value: selectedColor.value.rgb[2], fill: '#42a5f5' },
])

const switchDataset = (next: ColorDatasetKey): void => {
  if (dataset.value === next) return
  dataset.value = next
  activeSeries.value = 'all'
  searchQuery.value = ''
  selectedId.value = (next === 'cn' ? CN_TRADITIONAL_COLORS : JP_TRADITIONAL_COLORS)[0].id
}

const pickRandomColor = (): void => {
  const pool = filteredColors.value.length > 0 ? filteredColors.value : currentDataset.value
  const next = pool[Math.floor(Math.random() * pool.length)]
  if (next) selectedId.value = next.id
}

const onKeydown = (e: KeyboardEvent): void => {
  const tag = e.target instanceof HTMLElement ? e.target.tagName : ''
  if (tag === 'INPUT' || tag === 'TEXTAREA') return
  const list = filteredColors.value
  if (list.length === 0) return
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
    e.preventDefault()
    const idx = list.findIndex((c) => c.id === selectedColor.value.id)
    selectedId.value = list[(idx + 1) % list.length].id
  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
    e.preventDefault()
    const idx = list.findIndex((c) => c.id === selectedColor.value.id)
    selectedId.value = list[(idx - 1 + list.length) % list.length].id
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<style scoped>
.tc-page {
  position: relative;
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  transition:
    background-color 0.55s cubic-bezier(0.22, 1, 0.36, 1),
    color 0.35s ease;
  overflow-x: hidden;
}

.tc-light-bg {
  --tc-ink: #1e1b24;
  --tc-ink-soft: rgba(30, 27, 36, 0.68);
  --tc-surface: rgba(255, 255, 255, 0.42);
  --tc-surface-strong: rgba(255, 255, 255, 0.72);
  --tc-border: rgba(30, 27, 36, 0.12);
  --tc-track: rgba(30, 27, 36, 0.12);
  --tc-card-bg: rgba(255, 255, 255, 0.84);
  --tc-card-ink: #1e1b24;
  color: var(--tc-ink);
}

.tc-dark-bg {
  --tc-ink: #f8f6f2;
  --tc-ink-soft: rgba(248, 246, 242, 0.72);
  --tc-surface: rgba(255, 255, 255, 0.12);
  --tc-surface-strong: rgba(255, 255, 255, 0.22);
  --tc-border: rgba(255, 255, 255, 0.2);
  --tc-track: rgba(255, 255, 255, 0.18);
  --tc-card-bg: rgba(24, 22, 28, 0.62);
  --tc-card-ink: #f8f6f2;
  color: var(--tc-ink);
}

.tc-grain {
  pointer-events: none;
  position: fixed;
  inset: 0;
  background:
    radial-gradient(circle at 20% 20%, rgba(255, 255, 255, 0.12), transparent 55%),
    radial-gradient(circle at 80% 85%, rgba(0, 0, 0, 0.12), transparent 60%);
}

.tc-topbar {
  position: relative;
  z-index: 2;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 24px;
  border-bottom: 1px solid var(--tc-border);
  backdrop-filter: blur(12px);
}

.tc-topbar-left,
.tc-topbar-right {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.tc-icon-btn,
.tc-pill-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid var(--tc-border);
  background: var(--tc-surface);
  color: var(--tc-ink);
  cursor: pointer;
  transition:
    background-color 0.2s,
    transform 0.15s;
}

.tc-icon-btn {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  justify-content: center;
}

.tc-pill-btn {
  height: 38px;
  padding: 0 14px;
  border-radius: 999px;
  font-size: 0.86rem;
  font-weight: 500;
}

.tc-icon-btn:hover,
.tc-pill-btn:hover {
  background: var(--tc-surface-strong);
  transform: translateY(-1px);
}

.tc-brand {
  display: flex;
  flex-direction: column;
}

.tc-brand-title {
  font-size: 1.05rem;
  font-weight: 700;
  letter-spacing: 0.08em;
}

.tc-brand-sub {
  font-size: 0.65rem;
  letter-spacing: 0.18em;
  color: var(--tc-ink-soft);
}

.tc-dataset-switch {
  display: inline-flex;
  padding: 3px;
  border-radius: 999px;
  background: var(--tc-surface);
  border: 1px solid var(--tc-border);
  gap: 2px;
}

.tc-seg-btn {
  border: 0;
  background: transparent;
  color: var(--tc-ink-soft);
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 0.84rem;
  font-weight: 500;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition:
    background-color 0.2s,
    color 0.2s;
}

.tc-seg-btn.active {
  background: var(--tc-surface-strong);
  color: var(--tc-ink);
}

.tc-count {
  font-size: 0.72rem;
  opacity: 0.75;
}

.tc-workspace {
  position: relative;
  z-index: 2;
  flex: 1;
  display: grid;
  grid-template-columns: minmax(320px, 420px) minmax(0, 1fr);
  gap: 24px;
  padding: 24px;
  max-width: 1440px;
  width: 100%;
  margin: 0 auto;
  box-sizing: border-box;
}

.tc-hero {
  position: sticky;
  top: 24px;
  align-self: start;
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 24px;
  border-radius: 20px;
  background: var(--tc-surface);
  border: 1px solid var(--tc-border);
  backdrop-filter: blur(18px);
}

.tc-hero-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}

.tc-reading {
  font-size: 0.9rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--tc-ink-soft);
}

.tc-name {
  margin: 4px 0 0;
  font-size: clamp(2.1rem, 4vw, 3.1rem);
  line-height: 1.15;
  font-weight: 700;
  letter-spacing: 0.06em;
  font-family: "Noto Serif SC", "Songti SC", "STSong", "SimSun", serif;
}

.tc-tra {
  margin-top: 6px;
  font-size: 0.84rem;
  color: var(--tc-ink-soft);
}

.tc-hex-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  border-radius: 10px;
  border: 1px solid var(--tc-border);
  background: var(--tc-surface-strong);
  color: var(--tc-ink);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.92rem;
  font-weight: 600;
  cursor: pointer;
  flex-shrink: 0;
}

.tc-desc {
  margin: 0;
  font-size: 0.9rem;
  line-height: 1.65;
  color: var(--tc-ink-soft);
}

.tc-metrics-grid {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.tc-metric-card {
  padding: 14px;
  border-radius: 14px;
  background: var(--tc-surface);
  border: 1px solid var(--tc-border);
}

.tc-metric-label {
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  color: var(--tc-ink-soft);
  margin-bottom: 10px;
}

.tc-cmyk-rings {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.tc-ring-item {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.tc-ring-svg {
  width: 48px;
  height: 48px;
  transform: rotate(-90deg);
}

.tc-ring-track {
  fill: none;
  stroke: var(--tc-track);
  stroke-width: 4;
}

.tc-ring-fill {
  fill: none;
  stroke-width: 4;
  stroke-linecap: round;
  transition: stroke-dashoffset 0.45s cubic-bezier(0.22, 1, 0.36, 1);
}

.tc-ring-val {
  position: absolute;
  top: 15px;
  font-size: 0.76rem;
  font-weight: 600;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}

.tc-ring-key {
  font-size: 0.74rem;
  color: var(--tc-ink-soft);
  font-weight: 600;
}

.tc-rgb-bars {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.tc-bar-row {
  display: grid;
  grid-template-columns: 16px 1fr 32px;
  align-items: center;
  gap: 10px;
}

.tc-bar-key {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--tc-ink-soft);
}

.tc-bar-track {
  height: 7px;
  border-radius: 999px;
  background: var(--tc-track);
  overflow: hidden;
}

.tc-bar-fill {
  height: 100%;
  border-radius: 999px;
  transition: width 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}

.tc-bar-val {
  text-align: right;
  font-size: 0.78rem;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}

.tc-hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tc-action-btn {
  flex: 1 1 auto;
  padding: 9px 12px;
  border-radius: 10px;
  border: 1px solid var(--tc-border);
  background: var(--tc-surface-strong);
  color: var(--tc-ink);
  font-size: 0.84rem;
  font-weight: 500;
  cursor: pointer;
  transition: transform 0.15s;
}

.tc-action-btn:hover {
  transform: translateY(-1px);
}

.tc-browser {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
}

.tc-controls {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.tc-search {
  position: relative;
  display: flex;
  align-items: center;
  background: var(--tc-surface);
  border: 1px solid var(--tc-border);
  border-radius: 14px;
  padding: 0 12px;
  backdrop-filter: blur(12px);
}

.tc-search-icon {
  color: var(--tc-ink-soft);
  font-size: 1.15rem;
}

.tc-search input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--tc-ink);
  padding: 11px 10px;
  font-size: 0.92rem;
}

.tc-search input::placeholder {
  color: var(--tc-ink-soft);
}

.tc-clear-btn {
  border: 0;
  background: transparent;
  color: var(--tc-ink-soft);
  cursor: pointer;
  display: inline-flex;
  padding: 4px;
}

.tc-series-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tc-series-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid var(--tc-border);
  background: var(--tc-surface);
  color: var(--tc-ink);
  font-size: 0.82rem;
  cursor: pointer;
  transition:
    background-color 0.2s,
    transform 0.15s;
}

.tc-series-chip.active {
  background: var(--tc-surface-strong);
  font-weight: 600;
}

.tc-series-dot {
  width: 11px;
  height: 11px;
  border-radius: 50%;
  border: 1px solid rgba(128, 128, 128, 0.35);
}

.tc-result-meta {
  display: flex;
  justify-content: space-between;
  font-size: 0.8rem;
  color: var(--tc-ink-soft);
}

.tc-empty {
  padding: 48px 16px;
  text-align: center;
  border-radius: 16px;
  background: var(--tc-surface);
  border: 1px solid var(--tc-border);
  color: var(--tc-ink-soft);
}

.tc-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(118px, 1fr));
  gap: 12px;
}

.tc-swatch {
  content-visibility: auto;
  contain-intrinsic-size: 118px 126px;
  display: flex;
  flex-direction: column;
  padding: 0;
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid var(--tc-border);
  background: var(--tc-card-bg);
  color: var(--tc-card-ink);
  cursor: pointer;
  text-align: left;
  transition:
    transform 0.16s ease,
    box-shadow 0.16s ease;
}

.tc-swatch:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.14);
}

.tc-swatch.selected {
  outline: 2px solid var(--tc-ink);
  outline-offset: 2px;
}

.tc-swatch-block {
  height: 74px;
  width: 100%;
  display: flex;
  align-items: flex-end;
  justify-content: flex-end;
  padding: 6px 8px;
  box-sizing: border-box;
}

.tc-swatch-hex {
  font-size: 0.68rem;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  opacity: 0;
  transition: opacity 0.18s;
}

.tc-swatch:hover .tc-swatch-hex,
.tc-swatch.selected .tc-swatch-hex {
  opacity: 0.88;
}

.on-light {
  color: #1e1b24;
}

.on-dark {
  color: #f8f6f2;
}

.tc-swatch-info {
  padding: 8px 10px 10px;
}

.tc-swatch-name {
  font-size: 0.9rem;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tc-swatch-reading {
  margin-top: 2px;
  font-size: 0.72rem;
  opacity: 0.68;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

@media (max-width: 860px) {
  .tc-workspace {
    grid-template-columns: 1fr;
    padding: 16px;
  }

  .tc-hero {
    position: static;
  }

  .tc-topbar {
    padding: 12px 16px;
  }
}
</style>
