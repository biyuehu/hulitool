<template>
  <div>
    <div class="mdui-m-b-2 mdui-m-t-5 mdui-container" v-if="dataDoc">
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
        <h5 v-if="dataDoc.origin.stat">
          <span class="mdui-text-color-green">总计调用次数:{{ dataStat.total }}</span>
          <span class="mdui-text-color-brown"> 今日调用次数:{{ dataStat.day }}</span>
        </h5>
      </div>
      <router-view />
      <br>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  type ComponentInternalInstance,
  type ComponentPublicInstance,
  getCurrentInstance,
  reactive,
  ref,
  watch,
} from 'vue'
import { useRoute } from 'vue-router'
import { type statType, tips } from '@/function'
import { getStat as fetchStat } from '@/http'
import type { DocRouteMeta } from '@/router/docRoutes'

const { proxy } = <ComponentInternalInstance>getCurrentInstance()
const dataStat = reactive<statType>({ total: 0, day: 0 })
const dataDoc = ref<DocRouteMeta | null>(null)
const route = useRoute()

const loadStat = (stat: string): void => {
  fetchStat(stat, false).catch((err) => tips(`错误：${err}`, 'red'))
  fetchStat(stat, true)
    .then((res) => {
      if (res) dataStat.day = dataStat.total = res.count
    })
    .catch((err) => tips(`错误：${err}`, 'red'))
}

const syncRoute = (): void => {
  const doc = route.meta as unknown as DocRouteMeta
  if (!doc.name) {
    ;(<ComponentPublicInstance>proxy).$router.push('/404')
    return
  }
  dataDoc.value = doc
  if (doc.origin?.stat) loadStat(doc.origin.stat)
}

syncRoute()
watch(() => route.fullPath, syncRoute)
</script>
