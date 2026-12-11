<template>
  <div class="tool-stack">
    <mdui-card class="panel-card">
      <div class="card-header">
        <strong>音程计算</strong>
        <mdui-button size="small" variant="tonal" icon="volume_up" @click="playNotes([intervalRoot, intervalTarget], false)">
          试听音程
        </mdui-button>
      </div>
      <div class="controls-row">
        <mdui-select
          label="根音"
          :value="intervalRoot"
          @change="intervalRoot = ($event.target as HTMLInputElement).value as NoteName"
          class="note-select"
        >
          <mdui-menu-item v-for="n in NOTE_NAMES" :key="n" :value="n">{{ n }}</mdui-menu-item>
        </mdui-select>
        <mdui-select
          label="目标音"
          :value="intervalTarget"
          @change="intervalTarget = ($event.target as HTMLInputElement).value as NoteName"
          class="note-select"
        >
          <mdui-menu-item v-for="n in NOTE_NAMES" :key="n" :value="n">{{ n }}</mdui-menu-item>
        </mdui-select>
        <div class="interval-readout">
          <strong>{{ intervalInfo.name }}</strong>
          <span class="semitone-tag">{{ intervalInfo.semitones }} 半音</span>
        </div>
      </div>
    </mdui-card>

    <mdui-card class="panel-card">
      <div class="card-header">
        <strong>音阶与调式生成</strong>
        <div class="header-actions">
          <mdui-button size="small" variant="tonal" icon="volume_up" @click="playNotes(scaleNotes, false)">
            依次试听
          </mdui-button>
          <mdui-button
            size="small"
            variant="text"
            icon="content_copy"
            @click="copyContent(scaleNotes.join(' - '))"
          >
            复制音阶
          </mdui-button>
        </div>
      </div>
      <div class="controls-row">
        <mdui-select
          label="主音"
          :value="scaleRoot"
          @change="scaleRoot = ($event.target as HTMLInputElement).value as NoteName"
          class="note-select"
        >
          <mdui-menu-item v-for="n in NOTE_NAMES" :key="n" :value="n">{{ n }}</mdui-menu-item>
        </mdui-select>
        <mdui-select
          label="音阶 / 调式"
          :value="scaleType"
          @change="scaleType = ($event.target as HTMLInputElement).value as ScaleType"
          class="type-select"
        >
          <mdui-menu-item v-for="t in SCALE_TYPES" :key="t" :value="t">{{ t }}</mdui-menu-item>
        </mdui-select>
      </div>
      <div class="notes-bar">
        <mdui-chip v-for="(n, idx) in scaleNotes" :key="`${n}-${idx}`" @click="playNotes([n], false)">
          {{ idx + 1 }} · {{ n }}
        </mdui-chip>
      </div>
    </mdui-card>

    <mdui-card class="panel-card">
      <div class="card-header">
        <strong>和弦构成</strong>
        <div class="header-actions">
          <mdui-button size="small" variant="tonal" icon="volume_up" @click="playNotes(chordNotes, true)">
            和弦齐奏
          </mdui-button>
          <mdui-button
            size="small"
            variant="text"
            icon="content_copy"
            @click="copyContent(chordNotes.join(' - '))"
          >
            复制和弦
          </mdui-button>
        </div>
      </div>
      <div class="controls-row">
        <mdui-select
          label="根音"
          :value="chordRoot"
          @change="chordRoot = ($event.target as HTMLInputElement).value as NoteName"
          class="note-select"
        >
          <mdui-menu-item v-for="n in NOTE_NAMES" :key="n" :value="n">{{ n }}</mdui-menu-item>
        </mdui-select>
        <mdui-select
          label="和弦类型"
          :value="chordType"
          @change="chordType = ($event.target as HTMLInputElement).value as ChordType"
          class="type-select"
        >
          <mdui-menu-item v-for="t in CHORD_TYPES" :key="t" :value="t">{{ t }}</mdui-menu-item>
        </mdui-select>
      </div>
      <div class="notes-bar">
        <mdui-chip v-for="(n, idx) in chordNotes" :key="`${n}-${idx}`" @click="playNotes([n], false)">
          {{ n }}
        </mdui-chip>
      </div>
    </mdui-card>

    <mdui-card class="panel-card">
      <div class="card-header">
        <strong>五度圈（点击试听对应大调主三和弦）</strong>
      </div>
      <div class="fifths-grid">
        <button
          v-for="item in CIRCLE_OF_FIFTHS"
          :key="item.major"
          type="button"
          class="fifth-btn"
          @click="playNotes(getChordNotes(item.major, '大三和弦'), true)"
        >
          <strong>{{ item.major }}</strong>
          <span class="fifth-minor">{{ item.minor }}</span>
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
import { copyContent } from '@/utils/browser'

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
.tool-stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.panel-card {
  width: 100%;
  padding: 16px;
}

.card-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
}

.header-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.controls-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.note-select {
  flex: 1 1 116px;
  min-width: 104px;
}

.type-select {
  flex: 1 1 164px;
  min-width: 140px;
}

.interval-readout {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  border-radius: 10px;
  background: color-mix(in srgb, var(--mdui-color-surface-container, #eef1f6) 72%, transparent);
}

.semitone-tag {
  font-size: 0.82rem;
  opacity: 0.78;
}

.notes-bar {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 12px;
}

.fifths-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(86px, 1fr));
  gap: 8px;
}

.fifth-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 10px 8px;
  border-radius: 10px;
  border: 1px solid color-mix(in srgb, var(--mdui-color-outline-variant, #c4c6d0) 65%, transparent);
  background: transparent;
  color: inherit;
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease;
}

.fifth-btn:hover {
  background: color-mix(in srgb, var(--mdui-color-primary, #0061a4) 12%, transparent);
  border-color: var(--mdui-color-primary, #0061a4);
}

.fifth-minor {
  font-size: 0.8rem;
  opacity: 0.75;
}
</style>
