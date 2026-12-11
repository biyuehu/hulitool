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
  background: rgba(var(--mdui-color-surface-container-low), 0.86);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(var(--mdui-color-outline-variant), 0.52);
}

.not-found-badge {
  display: inline-block;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  padding: 4px 10px;
  border-radius: 999px;
  color: rgb(var(--mdui-color-primary));
  background: rgba(var(--mdui-color-primary-container), 0.75);
}

.not-found-code {
  margin: 14px 0 6px;
  font-size: clamp(3.2rem, 9vw, 4.5rem);
  line-height: 1.05;
  font-weight: 800;
  color: rgb(var(--mdui-color-primary));
}

.not-found-title {
  margin: 0 0 8px;
  font-size: 1.05rem;
  font-weight: 600;
  color: rgb(var(--mdui-color-on-surface));
}

.not-found-path {
  margin: 0 0 22px;
  font-size: 0.84rem;
  color: rgb(var(--mdui-color-on-surface-variant));
  word-break: break-all;
}

.not-found-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
}
</style>
