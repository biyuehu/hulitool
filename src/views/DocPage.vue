<template>
  <div>
    <div v-if="progress" class="mdui-progress mdui-toolbar">
      <div class="mdui-progress-indeterminate"></div>
    </div>
    <div class="mdui-m-b-2 mdui-m-t-5 mdui-container">
      <span class="mdui-typo">
        <h3>
          {{ dataDoc.name }}
          <small v-if="dataDoc.descr"><br>{{ dataDoc.descr }}</small>
        </h3>
      </span>
      <router-view />
      <br>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, provide, ref } from 'vue'
import { useRoute } from 'vue-router'
import type { DocRouteMeta } from '@/router/docRoutes'

const route = useRoute()
const dataDoc = computed(() => route.meta as unknown as DocRouteMeta)
const progress = ref(false)
provide('setProgress', (v: boolean) => {
  progress.value = v
})
</script>
