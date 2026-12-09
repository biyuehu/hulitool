<template>
  <div style="display: flex; flex-direction: column; gap: 16px;">
    <CodecPanel
      before-label="时间戳"
      after-label="时间"
      encode-text="转时间"
      decode-text="转时间戳"
      decode-tooltip="时间戳是一个时间点的数字表示，它以Unix纪元时间（1970年1月1日 0点0分0秒）到当前时间的总秒数来表示"
      :rows="4"
      :initial-before="String(Math.round(Date.now() / 1000))"
      :encode="formatTimestamp"
      :decode="parseTimestamp"
    />

    <mdui-card style="width: 100%; padding: 16px;">
      <div
        style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; flex-wrap: wrap; gap: 8px;"
      >
        <strong>时间戳 / 时区检视</strong>
        <mdui-button variant="text" icon="schedule" @click="inspectInput = String(Math.floor(Date.now() / 1000))">
          填入当前时间戳
        </mdui-button>
      </div>
      <mdui-text-field
        label="输入秒/毫秒时间戳或日期字符串（如 2026-12-09 12:00:00）"
        :value="inspectInput"
        @input="inspectInput = ($event.target as HTMLInputElement).value"
      ></mdui-text-field>

      <div v-if="!inspected.ok" style="color: red; margin-top: 8px;">{{ inspected.error }}</div>
      <div
        v-else
        style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 8px; margin-top: 12px;"
      >
        <div>
          <strong>秒 (s)：</strong
          ><button type="button" class="copy-val" @click="copyContent(String(inspected.seconds))">
            {{ inspected.seconds }}
          </button>
        </div>
        <div>
          <strong>毫秒 (ms)：</strong
          ><button type="button" class="copy-val" @click="copyContent(String(inspected.millis))">
            {{ inspected.millis }}
          </button>
        </div>
        <div><strong>相对时间：</strong>{{ inspected.relative }}</div>
        <div>
          <strong>本地时间：</strong
          ><button type="button" class="copy-val" @click="copyContent(inspected.local)">{{ inspected.local }}</button>
        </div>
        <div>
          <strong>ISO 8601：</strong
          ><button type="button" class="copy-val" @click="copyContent(inspected.iso)">{{ inspected.iso }}</button>
        </div>
        <div>
          <strong>UTC：</strong
          ><button type="button" class="copy-val" @click="copyContent(inspected.utc)">{{ inspected.utc }}</button>
        </div>
        <div><strong>东京 (UTC+9)：</strong>{{ inspected.tokyo }}</div>
        <div><strong>纽约 (America/New_York)：</strong>{{ inspected.newYork }}</div>
      </div>
    </mdui-card>

    <mdui-card style="width: 100%; padding: 16px;">
      <strong style="display: block; margin-bottom: 8px;">批量换行转换</strong>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px;">
        <mdui-text-field
          label="每行一个时间戳或日期"
          rows="5"
          :value="batchInput"
          @input="batchInput = ($event.target as HTMLInputElement).value"
        ></mdui-text-field>
        <mdui-text-field label="转换结果" rows="5" readonly :value="batchOutput"></mdui-text-field>
      </div>
    </mdui-card>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import CodecPanel from '@/components/CodecPanel.vue'
import { batchConvertTimestamps, formatTimestamp, inspectTimestamp, parseTimestamp } from '@/core/time'
import { copyContent } from '@/utils/browser'

const inspectInput = ref(String(Math.floor(Date.now() / 1000)))
const inspected = computed(() => inspectTimestamp(inspectInput.value, Date.now()))

const batchInput = ref('1700000000\n2026-12-09 12:00:00')
const batchOutput = computed(() => batchConvertTimestamps(batchInput.value))
</script>

<style scoped>
.copy-val {
  background: none;
  border: none;
  padding: 0;
  color: inherit;
  font: inherit;
  cursor: pointer;
  text-decoration: underline dotted;
}
</style>
