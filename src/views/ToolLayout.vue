<template>
  <mdui-linear-progress
    v-if="progress"
    style="position: fixed; top: 0; left: 0; right: 0; z-index: 2000;"
  ></mdui-linear-progress>
  <div class="tool-layout-shell">
    <header class="tool-header-card">
      <div class="tool-header-top">
        <nav class="tool-breadcrumb" aria-label="面包屑导航">
          <button type="button" class="crumb-link" @click="router.push('/')">首页</button>
          <span class="crumb-sep">/</span>
          <span v-if="currentGroup" class="crumb-group">{{ currentGroup.name }}</span>
          <span v-if="currentGroup" class="crumb-sep">/</span>
          <span class="crumb-current">{{ route.meta.name }}</span>
        </nav>

        <mdui-button size="small" variant="tonal" icon="arrow_back" @click="router.push('/')">返回首页</mdui-button>
      </div>

      <div class="tool-title-row">
        <span class="tool-header-icon" aria-hidden="true">
          <span v-if="isSvgIcon(currentIcon)" v-html="currentIcon"></span>
          <mdui-icon v-else :name="currentIcon"></mdui-icon>
        </span>

        <div class="tool-title-copy">
          <div class="tool-title-line">
            <h1 class="tool-title">{{ route.meta.name }}</h1>
          </div>
          <p v-if="route.meta.descr" class="tool-descr">{{ route.meta.descr }}</p>
        </div>
      </div>
    </header>

    <router-view />
  </div>
</template>

<script setup lang="ts">
import { computed, provide, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toolGroups } from '@/router/toolRoutes'

const route = useRoute()
const router = useRouter()
const progress = ref(false)
provide('setProgress', (v: boolean) => {
  progress.value = v
})

const currentSlug = computed(() => route.path.replace(/^\/tool\//, '').replace(/^\/+/, ''))

const currentGroup = computed(() =>
  toolGroups.find((g) => g.items.some((item) => item.path.replace(/^\/+/, '') === currentSlug.value)),
)

const currentIcon = computed(() => route.meta.icon || currentGroup.value?.icon || 'build')

const isSvgIcon = (icon?: string): boolean => Boolean(icon?.trim().startsWith('<svg'))
</script>

<style scoped>
.tool-layout-shell {
  max-width: 1200px;
  margin: 20px auto 48px;
  padding: 0 16px;
}

.tool-header-card {
  margin-bottom: 18px;
  padding: 18px 22px;
}

.tool-header-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 12px;
  margin-bottom: 12px;
  border-bottom: 1px solid rgba(var(--mdui-color-outline-variant), 0.38);
}

.tool-breadcrumb {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  font-size: 0.84rem;
  color: rgb(var(--mdui-color-on-surface-variant));
}

.crumb-link {
  border: 0;
  padding: 2px 6px;
  border-radius: 6px;
  background: transparent;
  color: rgb(var(--mdui-color-primary));
  font-weight: 600;
  cursor: pointer;
}

.crumb-link:hover {
  background: rgba(var(--mdui-color-primary), 0.1);
}

.crumb-sep {
  opacity: 0.5;
}

.crumb-current {
  font-weight: 600;
  color: rgb(var(--mdui-color-on-surface));
}

.tool-title-row {
  display: flex;
  align-items: center;
  gap: 14px;
}

.tool-header-icon {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  color: rgb(var(--mdui-color-primary));
}

.tool-title-copy {
  min-width: 0;
  flex: 1;
}

.tool-title-line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.tool-title {
  margin: 0;
  font-size: clamp(1.25rem, 2.5vw, 1.6rem);
  line-height: 1.25;
  font-weight: 700;
  color: rgb(var(--mdui-color-on-surface));
}

.tool-descr {
  margin: 4px 0 0;
  font-size: 0.88rem;
  line-height: 1.45;
  color: rgb(var(--mdui-color-on-surface-variant));
}

@media (max-width: 640px) {
  .tool-layout-shell {
    margin: 14px auto 36px;
    padding: 0 12px;
  }

  .tool-header-card {
    padding: 14px 16px;
    border-radius: 16px;
  }
}
</style>
