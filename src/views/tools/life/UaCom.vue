<template>
  <div class="tool-stack">
    <mdui-card class="panel-card">
      <div class="ua-toolbar">
        <strong>User-Agent 输入</strong>
        <div class="ua-actions">
          <mdui-button size="small" variant="outlined" icon="refresh" @click="fillCurrentUa">
            当前浏览器 UA
          </mdui-button>
          <mdui-button size="small" variant="text" icon="delete_sweep" @click="uastr = ''">清空</mdui-button>
          <mdui-button size="small" variant="filled" icon="search" @click="uaData = parseUa(uastr)">解析</mdui-button>
        </div>
      </div>

      <mdui-text-field
        label="User-Agent 字符串"
        rows="4"
        :value="uastr"
        @input="uastr = ($event.target as HTMLInputElement).value"
      ></mdui-text-field>
    </mdui-card>

    <mdui-card v-if="uaData.ua" class="panel-card">
      <div class="result-header">
        <strong>解析结果</strong>
        <mdui-button size="small" variant="text" icon="content_copy" @click="copySummary">复制摘要</mdui-button>
      </div>

      <div class="ua-grid">
        <div class="ua-item">
          <span class="ua-label">浏览器</span>
          <span class="ua-value">{{ uaData.browser.name || '未知' }} {{ uaData.browser.version || '' }}</span>
        </div>
        <div class="ua-item">
          <span class="ua-label">渲染引擎</span>
          <span class="ua-value">{{ uaData.engine.name || '未知' }} {{ uaData.engine.version || '' }}</span>
        </div>
        <div class="ua-item">
          <span class="ua-label">操作系统</span>
          <span class="ua-value">{{ uaData.os.name || '未知' }} {{ uaData.os.version || '' }}</span>
        </div>
        <div class="ua-item">
          <span class="ua-label">CPU 架构</span>
          <span class="ua-value">{{ uaData.cpu.architecture || '未知' }}</span>
        </div>
        <div class="ua-item">
          <span class="ua-label">设备类型</span>
          <span class="ua-value">{{ uaData.device.type || '桌面 / 通用' }}</span>
        </div>
      </div>
    </mdui-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { UAParser } from 'ua-parser-js'
import { copyContent } from '@/utils/browser'

const getCurrentUserAgent = (): string =>
  typeof globalThis.navigator === 'object' && globalThis.navigator !== null
    ? globalThis.navigator.userAgent ?? ''
    : ''

const parseUa = (userAgentStr: string = getCurrentUserAgent()) => UAParser(userAgentStr)

const uastr = ref<string>(getCurrentUserAgent())
const uaData = ref(parseUa(uastr.value))

const fillCurrentUa = (): void => {
  const current = getCurrentUserAgent()
  uastr.value = current
  uaData.value = parseUa(current)
}

const copySummary = (): void => {
  const parts = [
    `浏览器: ${uaData.value.browser.name || '未知'} ${uaData.value.browser.version || ''}`.trim(),
    `引擎: ${uaData.value.engine.name || '未知'} ${uaData.value.engine.version || ''}`.trim(),
    `系统: ${uaData.value.os.name || '未知'} ${uaData.value.os.version || ''}`.trim(),
    `架构: ${uaData.value.cpu.architecture || '未知'}`,
    `设备: ${uaData.value.device.type || '桌面 / 通用'}`,
  ]
  copyContent(parts.join(' | '))
}
</script>

<style scoped>
.tool-stack {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.panel-card {
  width: 100%;
  padding: 16px;
}

.ua-toolbar,
.result-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 10px;
}

.ua-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.ua-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 10px;
}

.ua-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 10px 12px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--mdui-color-surface-container, #eef1f6) 72%, transparent);
}

.ua-label {
  font-size: 0.78rem;
  opacity: 0.72;
}

.ua-value {
  font-size: 0.94rem;
  font-weight: 600;
  word-break: break-word;
}
</style>
