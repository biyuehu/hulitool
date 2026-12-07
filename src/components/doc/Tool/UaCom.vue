<template>
  <div style="display: flex; flex-direction: column; gap: 12px;">
    <mdui-text-field
      label="User-Agent"
      rows="6"
      :value="uastr"
      @input="uastr = ($event.target as HTMLInputElement).value"
    ></mdui-text-field>
    <div>
      <mdui-button variant="filled" @click="uaData = parseUa(uastr)">解析</mdui-button>
    </div>
    <mdui-card v-if="uaData.ua" style="width: 100%; padding: 16px;">
      <h4 style="margin: 0 0 8px;">解析结果</h4>
      <span>浏览器: {{ uaData.browser.name }} 版本: {{ uaData.browser.version }} <br></span>
      <span>引擎: {{ uaData.engine.name }} 版本: {{ uaData.engine.version }} <br></span>
      <span>系统: {{ uaData.os.name }} {{ uaData.os.version }} <br></span>
      <span v-if="uaData.cpu.architecture">CPU: {{ uaData.cpu.architecture }} <br></span>
    </mdui-card>
  </div>
</template>

<script setup lang="ts">
import { UAParser } from 'ua-parser-js'
import { ref } from 'vue'

const parseUa = (userAgentStr: string = navigator.userAgent) => UAParser(userAgentStr)

const uastr = ref<string>(navigator.userAgent),
  uaData = ref(parseUa(uastr.value))
</script>
