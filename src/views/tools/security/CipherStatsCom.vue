<template>
  <div style="display: flex; flex-direction: column; gap: 16px;">
    <mdui-card style="width: 100%; padding: 16px;">
      <div
        style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; flex-wrap: wrap; gap: 8px;"
      >
        <strong>莫尔斯电码 / 盲文 / 凯撒密码</strong>
        <mdui-segmented-button-group
          :value="mode"
          @change="mode = ($event.target as HTMLInputElement).value as CipherTab"
        >
          <mdui-segmented-button value="morse">莫尔斯电码</mdui-segmented-button>
          <mdui-segmented-button value="braille">盲文</mdui-segmented-button>
          <mdui-segmented-button value="caesar">凯撒密码</mdui-segmented-button>
        </mdui-segmented-button-group>
      </div>

      <div v-if="mode === 'morse'" style="display: flex; flex-direction: column; gap: 10px;">
        <mdui-text-field
          label="明文"
          rows="3"
          :value="morsePlain"
          @input="morsePlain = ($event.target as HTMLInputElement).value"
        ></mdui-text-field>
        <div style="display: flex; gap: 8px; flex-wrap: wrap;">
          <mdui-button variant="filled" @click="morseCode = encodeMorse(morsePlain)">编码</mdui-button>
          <mdui-button variant="elevated" @click="morsePlain = decodeMorse(morseCode)">解码</mdui-button>
          <mdui-button variant="tonal" :icon="morsePlaying ? 'stop' : 'volume_up'" @click="toggleMorseAudio">
            {{ morsePlaying ? '停止播放' : '嘀嗒播放' }}
          </mdui-button>
        </div>
        <mdui-text-field
          label="电码（空格分字母，/ 分词）"
          rows="3"
          :value="morseCode"
          @input="morseCode = ($event.target as HTMLInputElement).value"
        ></mdui-text-field>
      </div>

      <div v-else-if="mode === 'braille'" style="display: flex; flex-direction: column; gap: 10px;">
        <mdui-text-field
          label="英文明文"
          rows="3"
          :value="braillePlain"
          @input="braillePlain = ($event.target as HTMLInputElement).value"
        ></mdui-text-field>
        <div style="display: flex; gap: 8px;">
          <mdui-button variant="filled" @click="brailleCode = encodeBraille(braillePlain)">转盲文</mdui-button>
          <mdui-button variant="elevated" @click="braillePlain = decodeBraille(brailleCode)">还原</mdui-button>
        </div>
        <mdui-text-field
          label="盲文字符"
          rows="3"
          :value="brailleCode"
          @input="brailleCode = ($event.target as HTMLInputElement).value"
        ></mdui-text-field>
      </div>

      <div v-else style="display: flex; flex-direction: column; gap: 10px;">
        <div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center;">
          <mdui-text-field
            style="width: 120px;"
            type="number"
            label="位移 (Shift)"
            :value="String(shift)"
            @input="shift = Number(($event.target as HTMLInputElement).value)"
          ></mdui-text-field>
          <mdui-radio-group
            :value="caesarMode"
            @change="caesarMode = ($event.target as HTMLInputElement).value as CaesarMode"
          >
            <mdui-radio value="alpha">仅英文字母</mdui-radio>
            <mdui-radio value="ascii">ASCII 可见字符</mdui-radio>
          </mdui-radio-group>
          <mdui-button variant="text" @click="shift = 13">ROT13</mdui-button>
        </div>
        <mdui-text-field
          label="原文"
          rows="3"
          :value="caesarInput"
          @input="caesarInput = ($event.target as HTMLInputElement).value"
        ></mdui-text-field>
        <mdui-text-field label="位移结果" rows="3" readonly :value="caesarOutput"></mdui-text-field>
      </div>
    </mdui-card>

    <mdui-card style="width: 100%; padding: 16px;">
      <strong style="display: block; margin-bottom: 10px;">文本统计与词频分析</strong>
      <mdui-text-field
        label="输入中英文文本"
        rows="5"
        :value="statsInput"
        @input="statsInput = ($event.target as HTMLInputElement).value"
      ></mdui-text-field>
      <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px;">
        <mdui-chip>总字符 {{ stats.totalChars }}</mdui-chip>
        <mdui-chip>中文 {{ stats.cjkChars }}</mdui-chip>
        <mdui-chip>英文词 {{ stats.latinWords }}</mdui-chip>
        <mdui-chip>UTF-8 {{ stats.bytes }} B</mdui-chip>
        <mdui-chip>预计阅读 {{ stats.readingMinutes }} 分钟</mdui-chip>
      </div>
      <div v-if="stats.topTokens.length > 0" style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px;">
        <mdui-chip v-for="t in stats.topTokens" :key="t.token">{{ t.token }} × {{ t.count }}</mdui-chip>
      </div>
    </mdui-card>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import {
  analyzeTextStats,
  type CaesarMode,
  caesarShift,
  decodeBraille,
  decodeMorse,
  encodeBraille,
  encodeMorse,
} from '@/core/cipherStats'

type CipherTab = 'morse' | 'braille' | 'caesar'

const mode = ref<CipherTab>('morse')
const morsePlain = ref('SOS FOXTOOL')
const morseCode = ref(encodeMorse('SOS FOXTOOL'))
const morsePlaying = ref(false)
let audioCtx: AudioContext | null = null
let stopAudioFlag = false

const braillePlain = ref('foxtool')
const brailleCode = ref(encodeBraille('foxtool'))

const shift = ref(13)
const caesarMode = ref<CaesarMode>('alpha')
const caesarInput = ref('Hello FoxTool!')
const caesarOutput = computed(() => caesarShift(caesarInput.value, shift.value, caesarMode.value))

const statsInput = ref('FoxTool 是一个纯前端工具箱，FoxTool uses Vue 3 and Bun.')
const stats = computed(() => analyzeTextStats(statsInput.value))

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms))

const beep = async (ctx: AudioContext, ms: number): Promise<void> => {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.frequency.value = 650
  gain.gain.value = 0.2
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start()
  await sleep(ms)
  osc.stop()
  osc.disconnect()
  gain.disconnect()
}

const toggleMorseAudio = async (): Promise<void> => {
  if (morsePlaying.value) {
    stopAudioFlag = true
    morsePlaying.value = false
    return
  }
  if (!audioCtx) audioCtx = new AudioContext()
  if (audioCtx.state === 'suspended') await audioCtx.resume()
  stopAudioFlag = false
  morsePlaying.value = true
  const unit = 80
  for (const ch of morseCode.value) {
    if (stopAudioFlag) break
    if (ch === '.') await beep(audioCtx, unit)
    else if (ch === '-') await beep(audioCtx, unit * 3)
    else if (ch === ' ') await sleep(unit * 2)
    else if (ch === '/') await sleep(unit * 4)
    await sleep(unit)
  }
  morsePlaying.value = false
}

onBeforeUnmount(() => {
  stopAudioFlag = true
  if (audioCtx) void audioCtx.close()
})
</script>
