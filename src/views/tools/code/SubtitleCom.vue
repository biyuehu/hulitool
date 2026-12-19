<template>
  <div style="display: flex; flex-direction: column; gap: 12px;">
    <div class="flex-wrap-row-center">
      <mdui-select
        label="输入格式"
        :value="fromFormat"
        @change="fromFormat = ($event.target as HTMLInputElement).value as SubtitleInputFormat"
        style="width: 130px;"
      >
        <mdui-menu-item value="lrc">LRC</mdui-menu-item>
        <mdui-menu-item value="srt">SRT</mdui-menu-item>
        <mdui-menu-item value="vtt">WebVTT</mdui-menu-item>
        <mdui-menu-item value="ass">ASS</mdui-menu-item>
      </mdui-select>

      <mdui-select
        label="输出格式"
        :value="toFormat"
        @change="toFormat = ($event.target as HTMLInputElement).value as SubtitleFormat"
        style="width: 130px;"
      >
        <mdui-menu-item value="srt">SRT</mdui-menu-item>
        <mdui-menu-item value="vtt">WebVTT</mdui-menu-item>
        <mdui-menu-item value="ass">ASS</mdui-menu-item>
        <mdui-menu-item value="lrc">LRC</mdui-menu-item>
        <mdui-menu-item value="txt">TXT 纯文本</mdui-menu-item>
      </mdui-select>

      <mdui-text-field
        label="时间偏移 (ms)"
        type="number"
        style="width: 140px;"
        :value="String(offsetMs)"
        @input="offsetMs = Number(($event.target as HTMLInputElement).value) || 0"
      ></mdui-text-field>

      <template v-if="fromFormat === 'lrc'">
        <mdui-select
          label="同时间戳多行"
          :value="sameTimeMode"
          @change="sameTimeMode = ($event.target as HTMLInputElement).value as LrcSameTimeMode"
          style="width: 150px;"
        >
          <mdui-menu-item value="merge">合并为双语</mdui-menu-item>
          <mdui-menu-item value="split">保留拆分</mdui-menu-item>
        </mdui-select>

        <mdui-text-field
          label="末句默认时长 (ms)"
          type="number"
          style="width: 160px;"
          :value="String(lastDurationMs)"
          @input="lastDurationMs = Math.max(0, Number(($event.target as HTMLInputElement).value) || 0)"
        ></mdui-text-field>
      </template>

      <input ref="fileInput" type="file" accept=".srt,.vtt,.ass,.lrc,.txt" style="display: none;" @change="onFilePick">
      <mdui-button variant="outlined" icon="upload_file" @click="triggerFilePick">导入文件</mdui-button>
    </div>

    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 12px;">
      <mdui-text-field
        label="输入字幕 / 歌词"
        rows="12"
        :value="input"
        @input="input = ($event.target as HTMLInputElement).value"
      ></mdui-text-field>
      <mdui-text-field
        label="转换结果"
        rows="12"
        readonly
        :value="converted.ok ? converted.output : ''"
      ></mdui-text-field>
    </div>

    <div v-if="!converted.ok" style="color: red;">{{ converted.error }}</div>
    <div v-else style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center;">
      <mdui-chip>共 {{ converted.count }} 条字幕</mdui-chip>
      <mdui-button variant="filled" icon="content_copy" @click="copyContent(converted.output)">复制结果</mdui-button>
      <mdui-button variant="tonal" icon="download" @click="downloadResult(converted.output)">导出文件</mdui-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  applyOffset,
  formatSubtitle,
  type LrcSameTimeMode,
  parseSubtitle,
  type SubtitleFormat,
  type SubtitleInputFormat,
} from '@/core/subtitle'
import { copyContent } from '@/utils/browser'

const fromFormat = ref<SubtitleInputFormat>('lrc')
const toFormat = ref<SubtitleFormat>('srt')
const offsetMs = ref(0)
const sameTimeMode = ref<LrcSameTimeMode>('merge')
const lastDurationMs = ref(3000)
const fileInput = ref<HTMLInputElement | null>(null)

const input = ref(
  '[00:52.01]ひらひらと舞う桜が  この町をまた彩る\n[00:52.010]hi ra hi ra to ma u sa ku ra ga  ko no ma chi wo ma ta i ro do ru\n[01:02.95]日が暮れるとまだ寒く\n[01:02.950]hi ga ku re ru to ma da sa mu ku\n[01:08.74]夜の帳（とばり）が僕らを包み込んだ\n[01:08.740]yo ru no to ba ri ga bo ku ra wo tsu tsu mi ko n da',
)

const converted = computed<{ ok: true; output: string; count: number } | { ok: false; error: string }>(() => {
  const parsed = parseSubtitle(input.value, fromFormat.value, {
    sameTimeMode: sameTimeMode.value,
    lastDurationMs: lastDurationMs.value,
  })
  if (!parsed.ok) return parsed
  const shifted = applyOffset(parsed.cues, offsetMs.value)
  return { ok: true, output: formatSubtitle(shifted, toFormat.value), count: shifted.length }
})

const triggerFilePick = (): void => {
  if (fileInput.value !== null) fileInput.value.click()
}

const onFilePick = (event: Event): void => {
  const target = event.target as HTMLInputElement
  const file = target.files !== null ? target.files[0] : void 0
  if (file === void 0) return
  const lastDot = file.name.lastIndexOf('.')
  const ext = lastDot >= 0 ? file.name.slice(lastDot + 1).toLowerCase() : ''
  if (ext === 'srt' || ext === 'vtt' || ext === 'ass' || ext === 'lrc') fromFormat.value = ext
  const reader = new FileReader()
  reader.onload = (): void => {
    if (typeof reader.result === 'string') input.value = reader.result
  }
  reader.readAsText(file)
  target.value = ''
}

const downloadResult = (content: string): void => {
  const url = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `subtitle.${toFormat.value}`
  a.click()
  URL.revokeObjectURL(url)
}
</script>
