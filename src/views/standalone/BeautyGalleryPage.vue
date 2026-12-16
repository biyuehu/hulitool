<template>
  <div class="bg-page">
    <header class="bg-topbar">
      <div class="bg-topbar-left">
        <button type="button" class="bg-icon-btn" aria-label="返回主页" title="返回主页" @click="router.push('/')">
          <mdui-icon name="arrow_back"></mdui-icon>
        </button>
        <div class="bg-brand">
          <span class="bg-brand-title">图库画廊</span>
          <span class="bg-brand-sub">GALLERY</span>
        </div>
      </div>

      <div class="bg-topbar-right">
        <div class="bg-seg">
          <button type="button" class="bg-seg-btn" :class="{ active: viewMode === 'grid' }" @click="viewMode = 'grid'">
            瀑布流
          </button>
          <button type="button" class="bg-seg-btn" :class="{ active: viewMode === 'single' }" @click="switchToSingle()">
            沉浸单图
          </button>
        </div>

        <div class="bg-seg">
          <button
            type="button"
            class="bg-seg-btn"
            :class="{ active: activeSource === 'all' }"
            @click="switchSource('all')"
          >
            全部
          </button>
          <button
            type="button"
            class="bg-seg-btn"
            :class="{ active: activeSource === 'alicdn' }"
            @click="switchSource('alicdn')"
          >
            图源 A
          </button>
          <button
            type="button"
            class="bg-seg-btn"
            :class="{ active: activeSource === 'chaoxing' }"
            @click="switchSource('chaoxing')"
          >
            图源 B
          </button>
        </div>

        <mdui-button variant="filled" icon="shuffle" @click="reshuffle()">
          {{ viewMode === 'grid' ? '随机换一批' : '再来一张' }}
        </mdui-button>
      </div>
    </header>

    <main v-if="viewMode === 'grid'" class="bg-main">
      <div class="bg-masonry">
        <button
          v-for="item in visibleItems"
          :key="`${shuffleSeed}-${item.id}`"
          type="button"
          class="bg-tile"
          @click="openLightbox(item)"
        >
          <img
            :src="item.url"
            :alt="`图库 #${item.id}`"
            loading="lazy"
            decoding="async"
            referrerpolicy="no-referrer"
            @error="markFailed(item.id)"
          >
          <span class="bg-tile-badge">#{{ item.id }}</span>
        </button>
      </div>

      <div ref="sentinelRef" class="bg-load-more">
        <mdui-button v-if="hasMore" variant="tonal" @click="loadMore()">
          加载更多（已显示 {{ visibleItems.length }} / {{ shuffledPool.length }}）
        </mdui-button>
        <span v-else class="bg-end-hint">已展示当前全部有效图片</span>
      </div>
    </main>

    <main v-else class="bg-single-main">
      <div v-if="spotlightItem" class="bg-single-card">
        <div class="bg-single-stage">
          <img
            :src="spotlightItem.url"
            :alt="`图库 #${spotlightItem.id}`"
            referrerpolicy="no-referrer"
            @error="pickSingle()"
          >
        </div>
        <div class="bg-single-footer">
          <span class="bg-single-meta">#{{ spotlightItem.id }} · {{ spotlightItem.source }}</span>
          <div class="bg-single-actions">
            <mdui-button variant="tonal" icon="content_copy" @click="copyContent(spotlightItem.url)">
              复制链接
            </mdui-button>
            <mdui-button variant="outlined" icon="open_in_new" :href="spotlightItem.url" target="_blank" rel="noopener">
              原图
            </mdui-button>
            <mdui-button variant="filled" icon="refresh" @click="pickSingle()">再来一张</mdui-button>
          </div>
        </div>
      </div>
    </main>

    <div v-if="lightboxItem" class="bg-lightbox" role="dialog" aria-modal="true" @click.self="lightboxItem = null">
      <button type="button" class="bg-lb-close" aria-label="关闭预览" @click="lightboxItem = null">
        <mdui-icon name="close"></mdui-icon>
      </button>
      <button type="button" class="bg-lb-nav prev" aria-label="上一张" @click="stepLightbox(-1)">
        <mdui-icon name="chevron_left"></mdui-icon>
      </button>
      <figure class="bg-lb-figure">
        <img :src="lightboxItem.url" :alt="`图库 #${lightboxItem.id}`" referrerpolicy="no-referrer">
        <figcaption class="bg-lb-bar">
          <span>#{{ lightboxItem.id }}</span>
          <div class="bg-lb-actions">
            <mdui-button size="small" variant="tonal" icon="content_copy" @click="copyContent(lightboxItem.url)">
              复制链接
            </mdui-button>
            <mdui-button
              size="small"
              variant="filled"
              icon="open_in_new"
              :href="lightboxItem.url"
              target="_blank"
              rel="noopener"
            >
              查看原图
            </mdui-button>
          </div>
        </figcaption>
      </figure>
      <button type="button" class="bg-lb-nav next" aria-label="下一张" @click="stepLightbox(1)">
        <mdui-icon name="chevron_right"></mdui-icon>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  BEAUTY_IMAGE_LIST,
  type BeautyImageItem,
  type BeautySourceKey,
  filterBeautyImages,
  pickShuffledBatch,
} from '@/core/beautyGallery'
import { copyContent } from '@/utils/browser'

const BATCH_SIZE = 24

const router = useRouter()
const viewMode = ref<'grid' | 'single'>('grid')
const activeSource = ref<BeautySourceKey>('all')
const shuffleSeed = ref(1)
const visibleCount = ref(BATCH_SIZE)
const failedIds = ref<Set<number>>(new Set())
const sentinelRef = ref<HTMLElement | null>(null)
const lightboxItem = ref<BeautyImageItem | null>(null)
const spotlightItem = ref<BeautyImageItem | null>(null)

const sourceItems = computed<BeautyImageItem[]>(() => filterBeautyImages(BEAUTY_IMAGE_LIST, activeSource.value))

const shuffledPool = ref<BeautyImageItem[]>(pickShuffledBatch(BEAUTY_IMAGE_LIST, BEAUTY_IMAGE_LIST.length))

const validPool = computed<BeautyImageItem[]>(() => shuffledPool.value.filter((item) => !failedIds.value.has(item.id)))

const visibleItems = computed<BeautyImageItem[]>(() => validPool.value.slice(0, visibleCount.value))

const hasMore = computed<boolean>(() => visibleCount.value < validPool.value.length)

const reshuffle = (): void => {
  if (viewMode.value === 'single') {
    pickSingle()
    return
  }
  shuffleSeed.value += 1
  visibleCount.value = BATCH_SIZE
  shuffledPool.value = pickShuffledBatch(sourceItems.value, sourceItems.value.length)
}

const switchSource = (next: BeautySourceKey): void => {
  if (activeSource.value === next) return
  activeSource.value = next
  visibleCount.value = BATCH_SIZE
  shuffledPool.value = pickShuffledBatch(sourceItems.value, sourceItems.value.length)
  if (viewMode.value === 'single') pickSingle()
}

const pickSingle = (): void => {
  const pool = sourceItems.value.filter((item) => !failedIds.value.has(item.id))
  const list = pool.length > 0 ? pool : sourceItems.value
  spotlightItem.value = list[Math.floor(Math.random() * list.length)] ?? null
}

const switchToSingle = (): void => {
  viewMode.value = 'single'
  if (!spotlightItem.value) pickSingle()
}

const loadMore = (): void => {
  visibleCount.value = Math.min(validPool.value.length, visibleCount.value + BATCH_SIZE)
}

const markFailed = (id: number): void => {
  const next = new Set(failedIds.value)
  next.add(id)
  failedIds.value = next
}

const openLightbox = (item: BeautyImageItem): void => {
  lightboxItem.value = item
}

const stepLightbox = (delta: number): void => {
  if (!lightboxItem.value || visibleItems.value.length === 0) return
  const currentId = lightboxItem.value.id
  const idx = visibleItems.value.findIndex((item) => item.id === currentId)
  if (idx === -1) return
  lightboxItem.value = visibleItems.value[(idx + delta + visibleItems.value.length) % visibleItems.value.length]
}

const onKeydown = (e: KeyboardEvent): void => {
  if (!lightboxItem.value) return
  if (e.key === 'Escape') {
    lightboxItem.value = null
  } else if (e.key === 'ArrowLeft') {
    stepLightbox(-1)
  } else if (e.key === 'ArrowRight') {
    stepLightbox(1)
  }
}

let observer: IntersectionObserver | null = null

const setupObserver = (): void => {
  if (observer) observer.disconnect()
  if (!sentinelRef.value || viewMode.value !== 'grid') return
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && hasMore.value) loadMore()
      }
    },
    { rootMargin: '400px' },
  )
  observer.observe(sentinelRef.value)
}

watch([sentinelRef, viewMode], () => setupObserver())

onMounted(() => {
  setupObserver()
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  if (observer) observer.disconnect()
  window.removeEventListener('keydown', onKeydown)
})
</script>

<style scoped>
.bg-page {
  min-height: 100dvh;
  background: rgb(var(--mdui-color-surface, 250 248 252));
  color: rgb(var(--mdui-color-on-surface, 28 27 31));
  display: flex;
  flex-direction: column;
}

.bg-topbar {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 24px;
  background: rgba(var(--mdui-color-surface-container, 243 237 247), 0.86);
  backdrop-filter: blur(16px);
  border-bottom: 1px solid rgba(var(--mdui-color-outline-variant, 202 196 208), 0.5);
}

.bg-topbar-left,
.bg-topbar-right {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.bg-icon-btn {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 1px solid rgba(var(--mdui-color-outline-variant, 202 196 208), 0.6);
  background: rgb(var(--mdui-color-surface-container-high, 236 230 240));
  color: inherit;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.bg-brand {
  display: flex;
  flex-direction: column;
}

.bg-brand-title {
  font-size: 1.05rem;
  font-weight: 700;
}

.bg-brand-sub {
  font-size: 0.72rem;
  opacity: 0.68;
}

.bg-seg {
  display: inline-flex;
  padding: 3px;
  border-radius: 999px;
  background: rgb(var(--mdui-color-surface-container-high, 236 230 240));
  gap: 2px;
}

.bg-seg-btn {
  border: 0;
  background: transparent;
  color: rgb(var(--mdui-color-on-surface-variant, 73 69 79));
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 0.84rem;
  font-weight: 500;
  cursor: pointer;
  transition:
    background-color 0.2s,
    color 0.2s;
}

.bg-seg-btn.active {
  background: rgb(var(--mdui-color-primary, 103 80 164));
  color: rgb(var(--mdui-color-on-primary, 255 255 255));
}

.bg-main {
  max-width: 1520px;
  width: 100%;
  margin: 0 auto;
  padding: 20px 24px 40px;
  box-sizing: border-box;
}

.bg-masonry {
  columns: 5 220px;
  column-gap: 14px;
}

.bg-tile {
  position: relative;
  display: block;
  width: 100%;
  break-inside: avoid;
  margin-bottom: 14px;
  padding: 0;
  border: 0;
  border-radius: 14px;
  overflow: hidden;
  background: rgb(var(--mdui-color-surface-container-low, 247 242 250));
  cursor: zoom-in;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.08);
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.bg-tile:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.16);
}

.bg-tile img {
  display: block;
  width: 100%;
  height: auto;
  min-height: 120px;
  object-fit: cover;
}

.bg-tile-badge {
  position: absolute;
  right: 8px;
  bottom: 8px;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.56);
  color: #fff;
  font-size: 0.72rem;
  opacity: 0;
  transition: opacity 0.18s;
}

.bg-tile:hover .bg-tile-badge {
  opacity: 1;
}

.bg-load-more {
  display: flex;
  justify-content: center;
  padding: 24px 0 8px;
}

.bg-end-hint {
  font-size: 0.86rem;
  opacity: 0.68;
}

.bg-single-main {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.bg-single-card {
  max-width: 960px;
  width: 100%;
  border-radius: 20px;
  overflow: hidden;
  background: rgb(var(--mdui-color-surface-container-low, 247 242 250));
  border: 1px solid rgba(var(--mdui-color-outline-variant, 202 196 208), 0.5);
  box-shadow: 0 12px 36px rgba(0, 0, 0, 0.12);
}

.bg-single-stage {
  display: flex;
  justify-content: center;
  align-items: center;
  background: rgba(0, 0, 0, 0.04);
  min-height: 360px;
  max-height: 74dvh;
}

.bg-single-stage img {
  max-width: 100%;
  max-height: 74dvh;
  object-fit: contain;
  display: block;
}

.bg-single-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 18px;
}

.bg-single-meta {
  font-size: 0.85rem;
  opacity: 0.72;
}

.bg-single-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.bg-lightbox {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: rgba(12, 12, 16, 0.86);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.bg-lb-figure {
  margin: 0;
  max-width: 90vw;
  max-height: 90dvh;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.bg-lb-figure img {
  max-width: 86vw;
  max-height: 78dvh;
  border-radius: 12px;
  object-fit: contain;
}

.bg-lb-bar {
  display: flex;
  align-items: center;
  gap: 16px;
  color: #fff;
  font-size: 0.9rem;
}

.bg-lb-actions {
  display: flex;
  gap: 8px;
}

.bg-lb-close,
.bg-lb-nav {
  position: fixed;
  border: 0;
  border-radius: 50%;
  width: 44px;
  height: 44px;
  background: rgba(255, 255, 255, 0.14);
  color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.bg-lb-close {
  top: 20px;
  right: 20px;
}

.bg-lb-nav.prev {
  left: 20px;
}

.bg-lb-nav.next {
  right: 20px;
}

@media (max-width: 640px) {
  .bg-topbar,
  .bg-main {
    padding-left: 14px;
    padding-right: 14px;
  }

  .bg-masonry {
    columns: 2 140px;
    column-gap: 10px;
  }

  .bg-tile {
    margin-bottom: 10px;
  }
}
</style>
