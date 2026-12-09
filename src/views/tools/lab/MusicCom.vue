<template>
  <div style="display: flex; flex-direction: column; gap: 16px;">
    <mdui-card style="width: 100%; padding: 16px;">
      <strong style="display: block; margin-bottom: 10px;">音程计算</strong>
      <div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center;">
        <mdui-select
          label="根音"
          :value="intervalRoot"
          @change="intervalRoot = ($event.target as HTMLInputElement).value as NoteName"
          style="width: 110px;"
        >
          <mdui-menu-item v-for="n in NOTE_NAMES" :key="n" :value="n">{{ n }}</mdui-menu-item>
        </mdui-select>
        <mdui-select
          label="目标音"
          :value="intervalTarget"
          @change="intervalTarget = ($event.target as HTMLInputElement).value as NoteName"
          style="width: 110px;"
        >
          <mdui-menu-item v-for="n in NOTE_NAMES" :key="n" :value="n">{{ n }}</mdui-menu-item>
        </mdui-select>
        <span><strong>{{ intervalInfo.name }}</strong>（{{ intervalInfo.semitones }} 半音）</span>
        <mdui-button variant="tonal" icon="volume_up" @click="playNotes([intervalRoot, intervalTarget], false)"
          >试听音程</mdui-button
        >
      </div>
    </mdui-card>

    <mdui-card style="width: 100%; padding: 16px;">
      <strong style="display: block; margin-bottom: 10px;">音阶与调式生成</strong>
      <div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center;">
        <mdui-select
          label="主音"
          :value="scaleRoot"
          @change="scaleRoot = ($event.target as HTMLInputElement).value as NoteName"
          style="width: 110px;"
        >
          <mdui-menu-item v-for="n in NOTE_NAMES" :key="n" :value="n">{{ n }}</mdui-menu-item>
        </mdui-select>
        <mdui-select
          label="音阶 / 调式"
          :value="scaleType"
          @change="scaleType = ($event.target as HTMLInputElement).value as ScaleType"
          style="width: 150px;"
        >
          <mdui-menu-item v-for="t in SCALE_TYPES" :key="t" :value="t">{{ t }}</mdui-menu-item>
        </mdui-select>
        <mdui-button variant="tonal" icon="volume_up" @click="playNotes(scaleNotes, false)">依次试听</mdui-button>
      </div>
      <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-top: 12px;">
        <mdui-chip v-for="n in scaleNotes" :key="n" @click="playNotes([n], false)">{{ n }}</mdui-chip>
      </div>
    </mdui-card>

    <mdui-card style="width: 100%; padding: 16px;">
      <strong style="display: block; margin-bottom: 10px;">和弦构成</strong>
      <div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center;">
        <mdui-select
          label="根音"
          :value="chordRoot"
          @change="chordRoot = ($event.target as HTMLInputElement).value as NoteName"
          style="width: 110px;"
        >
          <mdui-menu-item v-for="n in NOTE_NAMES" :key="n" :value="n">{{ n }}</mdui-menu-item>
        </mdui-select>
        <mdui-select
          label="和弦类型"
          :value="chordType"
          @change="chordType = ($event.target as HTMLInputElement).value as ChordType"
          style="width: 150px;"
        >
          <mdui-menu-item v-for="t in CHORD_TYPES" :key="t" :value="t">{{ t }}</mdui-menu-item>
        </mdui-select>
        <mdui-button variant="tonal" icon="volume_up" @click="playNotes(chordNotes, true)">和弦齐奏</mdui-button>
      </div>
      <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-top: 12px;">
        <mdui-chip v-for="n in chordNotes" :key="n" @click="playNotes([n], false)">{{ n }}</mdui-chip>
      </div>
    </mdui-card>

    <mdui-card style="width: 100%; padding: 16px;">
      <strong style="display: block; margin-bottom: 10px;">五度圈（点击试听对应大调主三和弦）</strong>
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(90px, 1fr)); gap: 8px;">
        <button
          v-for="item in CIRCLE_OF_FIFTHS"
          :key="item.major"
          type="button"
          class="fifth-btn"
          @click="playNotes(getChordNotes(item.major, '大三和弦'), true)"
        >
          <strong>{{ item.major }}</strong>
          <span style="font-size: 0.8rem; opacity: 0.75;">{{ item.minor }}</span>
        </button>
      </div>
    </mdui-card>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import {
  CHORD_FORMULAS,
  type ChordType,
  CIRCLE_OF_FIFTHS,
  getChordNotes,
  getIntervalInfo,
  getScaleNotes,
  NOTE_NAMES,
  type NoteName,
  noteToFrequency,
  SCALE_FORMULAS,
  type ScaleType,
} from '@/core/music'

const SCALE_TYPES = Object.keys(SCALE_FORMULAS) as ScaleType[]
const CHORD_TYPES = Object.keys(CHORD_FORMULAS) as ChordType[]

const intervalRoot = ref<NoteName>('C')
const intervalTarget = ref<NoteName>('G')
const intervalInfo = computed(() => getIntervalInfo(intervalRoot.value, intervalTarget.value))

const scaleRoot = ref<NoteName>('C')
const scaleType = ref<ScaleType>('大调')
const scaleNotes = computed(() => getScaleNotes(scaleRoot.value, scaleType.value))

const chordRoot = ref<NoteName>('C')
const chordType = ref<ChordType>('大七和弦')
const chordNotes = computed(() => getChordNotes(chordRoot.value, chordType.value))

let audioCtx: AudioContext | null = null

const playTone = (ctx: AudioContext, freq: number, delaySec: number, durationSec: number): void => {
  const start = ctx.currentTime + delaySec
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(freq, start)
  gain.gain.setValueAtTime(0.001, start)
  gain.gain.exponentialRampToValueAtTime(0.22, start + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.001, start + durationSec)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(start)
  osc.stop(start + durationSec)
}

const playNotes = (notes: NoteName[], simultaneous: boolean): void => {
  if (!audioCtx) audioCtx = new AudioContext()
  if (audioCtx.state === 'suspended') void audioCtx.resume()
  for (let i = 0; i < notes.length; i++) {
    const freq = noteToFrequency(notes[i], 4)
    playTone(audioCtx, freq, simultaneous ? 0 : i * 0.24, simultaneous ? 0.8 : 0.35)
  }
}

onBeforeUnmount(() => {
  if (audioCtx) void audioCtx.close()
})
</script>

<style scoped>
.fifth-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 10px 8px;
  border-radius: 8px;
  border: 1px solid rgba(var(--mdui-color-outline-variant), 0.7);
  background: transparent;
  color: inherit;
  cursor: pointer;
}

.fifth-btn:hover {
  background: rgba(var(--mdui-color-primary), 0.12);
}
</style>
