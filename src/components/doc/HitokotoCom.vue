<template>
  <div class="mdui-text-center mdui-center">
    <div class="mdui-text-valign" v-if="(<obj>dataRes).msg">
      <h2><strong>{{ (<obj>dataRes).msg }}</strong></h2>
      <h4
        v-if="(<obj>dataRes).from && (<obj>dataRes).from !== ' '"
        class="mdui-text-right mdui-text-color-{{ dataOther.color }}"
      >
        ——{{ (<obj>dataRes).from }}
      </h4>
      <h4 class="mdui-text-right mdui-text-color-"><small>类型:{{ (<obj>dataRes).type }}</small></h4>
    </div>
    <button
      type="button"
      @click="getData()"
      class="mdui-btn mdui-btn-raised mdui-btn-dense mdui-color-theme-accent mdui-ripple"
    >
      再来一句
    </button>
  </div>
</template>

<script setup lang="ts">
import { inject, ref } from 'vue'
import type { obj, resType } from '@/function'

const dataRes = ref(<resType | object>inject('dataRes')),
  getData = ref(inject<() => void>('getData', () => {}))
</script>
