<template>
  <div
    style="display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 60vh; gap: 16px; text-align: center;"
  >
    <h1 style="font-size: 4rem; margin: 0;">404</h1>
    <p style="margin: 0; opacity: 0.7;">页面不存在</p>
    <mdui-button variant="filled" icon="home" @click="router.push('/')">返回首页</mdui-button>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()
</script>
