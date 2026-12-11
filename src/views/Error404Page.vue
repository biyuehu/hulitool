<template>
  <div class="not-found-shell">
    <mdui-card class="not-found-card">
      <span class="not-found-badge">404 · ROUTE NOT FOUND</span>
      <h1 class="not-found-code">404</h1>
      <p class="not-found-title">当前访问的页面或工具路径不存在</p>
      <p class="not-found-path">请求路径：<code>{{ route.fullPath }}</code></p>
      <div class="not-found-actions">
        <mdui-button variant="filled" icon="home" @click="router.push('/')">返回首页</mdui-button>
        <mdui-button variant="tonal" icon="explore" @click="router.push('/tool/html')">打开工具台</mdui-button>
      </div>
    </mdui-card>
  </div>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'

const router = useRouter()
const route = useRoute()
</script>

<style scoped>
.not-found-shell {
  min-height: calc(100vh - 120px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 28px 16px;
}

.not-found-card {
  width: 100%;
  max-width: 520px;
  padding: 32px 28px;
  border-radius: 22px;
  text-align: center;
  background: color-mix(in srgb, var(--mdui-color-surface-container-low, #f7f9fc) 86%, transparent);
  backdrop-filter: blur(12px);
  border: 1px solid color-mix(in srgb, var(--mdui-color-outline-variant, #c4c6d0) 52%, transparent);
}

.not-found-badge {
  display: inline-block;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  padding: 4px 10px;
  border-radius: 999px;
  color: var(--mdui-color-primary, #0061a4);
  background: color-mix(in srgb, var(--mdui-color-primary-container, #d1e4ff) 75%, transparent);
}

.not-found-code {
  margin: 14px 0 6px;
  font-size: clamp(3.2rem, 9vw, 4.5rem);
  line-height: 1.05;
  font-weight: 800;
  color: var(--mdui-color-primary, #0061a4);
}

.not-found-title {
  margin: 0 0 8px;
  font-size: 1.05rem;
  font-weight: 600;
  color: var(--mdui-color-on-surface, #1a1c1e);
}

.not-found-path {
  margin: 0 0 22px;
  font-size: 0.84rem;
  color: var(--mdui-color-on-surface-variant, #43474e);
  word-break: break-all;
}

.not-found-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
}
</style>
