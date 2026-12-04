<template>
  <div>
    <div class="mdui-m-b-2 mdui-m-t-5 mdui-container">
      <span class="mdui-typo">
        <h3>
          {{ dataDoc.name }}
          <small v-if="dataDoc.descr"><br>{{ dataDoc.descr }}</small>
        </h3>
      </span>
      <div v-if="dataDoc.origin">
        <strong v-if="dataDoc.origin.from">来源:{{ dataDoc.origin.from }}<br></strong>
        <strong v-if="dataDoc.origin.doc">
          文档:<a target="_blank" :href="dataDoc.origin.doc">{{ dataDoc.origin.doc }}</a><br>
        </strong>
      </div>
      <router-view />
      <br>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import type { DocRouteMeta } from '@/router/docRoutes'

const route = useRoute()
const dataDoc = computed(() => route.meta as unknown as DocRouteMeta)
</script>
