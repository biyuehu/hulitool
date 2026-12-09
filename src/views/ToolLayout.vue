<template>
  <mdui-linear-progress
    v-if="progress"
    style="position: fixed; top: 0; left: 0; right: 0; z-index: 2000;"
  ></mdui-linear-progress>
  <div style="max-width: 1200px; margin: 24px auto; padding: 0 16px;">
    <div class="mdui-prose">
      <h3>
        {{ route.meta.name }}
        <small v-if="route.meta.descr"><br>{{ route.meta.descr }}</small>
      </h3>
    </div>
    <router-view />
    <br>
  </div>
</template>

<script setup lang="ts">
import { provide, ref } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const progress = ref(false)
provide('setProgress', (v: boolean) => {
  progress.value = v
})
</script>
