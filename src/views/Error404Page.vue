<template>
  <div style="padding: 24px;">
    <h3>CodeMirror 控制变量测试</h3>
    <CodemirrorCom v-model="code" lang="javascript" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import CodemirrorCom from '@/components/CodemirrorCom.vue'

const code = ref('console.log("hello codemirror")')
</script>
