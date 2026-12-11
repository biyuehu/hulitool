<template>
  <div
    class="tool-stack"
    :class="{
      'is-fullscreen': isFullscreen,
      'is-landscape': isLandscape,
      'is-portrait': !isLandscape,
    }"
  >
    <mdui-card class="panel-card piano-stage-card">
      <div class="card-header">
        <strong>模拟钢琴</strong>
        <div class="header-actions">
          <mdui-chip :selected="showLabels" @click="showLabels = !showLabels">音名 / 键位</mdui-chip>
          <mdui-chip :selected="sustainPedal" @click="toggleSustain">延音踏板（Space）</mdui-chip>
          <mdui-chip :selected="isMuted" @click="toggleMute">
            {{ isMuted ? '已静音' : '静音' }}
          </mdui-chip>
          <mdui-button size="small" variant="text" icon="volume_off" @click="stopAllVoices">停音</mdui-button>
          <mdui-button
            size="small"
            variant="tonal"
            :icon="isFullscreen ? 'fullscreen_exit' : 'fullscreen'"
            @click="toggleFullscreen"
          >
            {{ isFullscreen ? '退出全屏' : '全屏' }}
          </mdui-button>
        </div>
      </div>

      <div class="controls-row">
        <div class="octave-group">
          <mdui-button
            size="small"
            variant="outlined"
            icon="remove"
            :disabled="baseOctave <= MIN_PIANO_OCTAVE"
            @click="shiftOctave(-1)"
          >
            降八度
          </mdui-button>
          <span class="octave-readout">C{{ baseOctave }} – C{{ baseOctave + 2 }}</span>
          <mdui-button
            size="small"
            variant="outlined"
            icon="add"
            :disabled="baseOctave >= MAX_PIANO_OCTAVE"
            @click="shiftOctave(1)"
          >
            升八度
          </mdui-button>
        </div>

        <mdui-select
          label="音色合成"
          :value="timbre"
          class="timbre-select"
          @change="timbre = ($event.target as HTMLInputElement).value as PianoTimbre"
        >
          <mdui-menu-item value="piano">三角琴（Warm Triangle）</mdui-menu-item>
          <mdui-menu-item value="rhodes">电钢琴（Rhodes Sine）</mdui-menu-item>
          <mdui-menu-item value="organ">风琴（Pipe Organ）</mdui-menu-item>
        </mdui-select>

        <mdui-select
          label="音阶高亮"
          :value="highlightScale"
          class="scale-select"
          @change="highlightScale = ($event.target as HTMLInputElement).value as 'none' | ScaleType"
        >
          <mdui-menu-item value="none">关闭高亮</mdui-menu-item>
          <mdui-menu-item v-for="t in SCALE_TYPES" :key="t" :value="t">{{ t }}</mdui-menu-item>
        </mdui-select>

        <mdui-select
          v-if="highlightScale !== 'none'"
          label="调性主音"
          :value="scaleRoot"
          class="root-select"
          @change="scaleRoot = ($event.target as HTMLInputElement).value as NoteName"
        >
          <mdui-menu-item v-for="n in NOTE_NAMES" :key="n" :value="n">{{ n }}</mdui-menu-item>
        </mdui-select>
      </div>

      <div class="status-bar">
        <span>当前激活：<strong>{{ activeDisplay }}</strong></span>
        <span class="hint-text"
          >{{ isLandscape ? '横向宽屏排布' : '竖屏紧凑排布' }} · 下排 Z–M / S,D,G,H,J 为 C{{ baseOctave }}；上排 Q–U /
          2,3,5,6,7 为 C{{ baseOctave + 1 }}</span
        >
      </div>

      <div ref="keyboardScrollRef" class="keyboard-scroll" :class="{ 'is-portrait': !isLandscape }">
        <div
          class="piano-board"
          :class="{ 'is-portrait': !isLandscape }"
          :style="{ width: `${whiteKeyCount * whiteKeyWidth}px` }"
        >
          <button
            v-for="key in whiteKeys"
            :key="key.midi"
            type="button"
            class="white-key"
            :class="{
              'is-active': isKeyActive(key.midi),
              'is-highlighted': isKeyHighlighted(key.note),
            }"
            :style="{ width: `${whiteKeyWidth}px`, flexBasis: `${whiteKeyWidth}px` }"
            @pointerdown.prevent="pressMidi(key.midi)"
            @pointerup="releaseMidi(key.midi)"
            @pointerleave="releasePointerKey(key.midi)"
            @pointercancel="releasePointerKey(key.midi)"
          >
            <span v-if="showLabels" class="key-kbd">{{ key.keyboardKey ?? '' }}</span>
            <span v-if="showLabels" class="key-note">{{ key.label }}</span>
          </button>

          <button
            v-for="key in blackKeys"
            :key="key.midi"
            type="button"
            class="black-key"
            :class="{
              'is-active': isKeyActive(key.midi),
              'is-highlighted': isKeyHighlighted(key.note),
            }"
            :style="{
              left: `${(key.whiteIndex + 1) * whiteKeyWidth - blackKeyWidth / 2}px`,
              width: `${blackKeyWidth}px`,
            }"
            @pointerdown.prevent="pressMidi(key.midi)"
            @pointerup="releaseMidi(key.midi)"
            @pointerleave="releasePointerKey(key.midi)"
            @pointercancel="releasePointerKey(key.midi)"
          >
            <span v-if="showLabels && key.keyboardKey" class="black-kbd">{{ key.keyboardKey }}</span>
          </button>
        </div>
      </div>
    </mdui-card>

    <mdui-card v-if="!isFullscreen" class="panel-card">
      <div class="card-header">
        <strong>简易片段记录与回放</strong>
        <div class="header-actions">
          <mdui-button
            size="small"
            variant="tonal"
            icon="play_arrow"
            :disabled="recordedSteps.length === 0 || isPlaying"
            @click="replaySequence"
          >
            回放
          </mdui-button>
          <mdui-button
            size="small"
            variant="text"
            icon="content_copy"
            :disabled="recordedSteps.length === 0"
            @click="copyContent(formatMidiSequence(recordedSteps.map((s) => s.midi)))"
          >
            复制音符
          </mdui-button>
          <mdui-button
            size="small"
            variant="text"
            icon="delete_sweep"
            :disabled="recordedSteps.length === 0"
            @click="clearSequence"
          >
            清空记录
          </mdui-button>
        </div>
      </div>
      <div v-if="recordedSteps.length === 0" class="record-readout">
        弹奏琴键后会自动记录最近音符序列，点击「回放」可按间隔还原演奏。
      </div>
      <div v-else class="record-tokens">
        <span
          v-for="(step, idx) in recordedSteps"
          :key="`${step.midi}-${idx}`"
          class="record-token"
          :class="{ 'is-playing-step': playingStepIndex === idx }"
        >
          {{ midiToNoteOctave(step.midi).label }}
        </span>
      </div>
    </mdui-card>
  </div>
</template>
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { getScaleNotes, NOTE_NAMES, type NoteName, SCALE_FORMULAS, type ScaleType } from '@/core/music'
import {
  buildPianoKeys,
  DEFAULT_BASE_OCTAVE,
  formatMidiSequence,
  MAX_PIANO_OCTAVE,
  MIN_PIANO_OCTAVE,
  midiToFrequency,
  midiToNoteOctave,
  type PianoTimbre,
  resolveMidiFromKeyboardCode,
} from '@/core/piano'
import { copyContent } from '@/utils/browser'

interface ActiveVoice {
  osc: OscillatorNode
  gain: GainNode
  released: boolean
}

interface RecordedStep {
  midi: number
  deltaMs: number
}

const SCALE_TYPES = Object.keys(SCALE_FORMULAS) as ScaleType[]
const MAX_RECORDED_STEPS = 64

const baseOctave = ref<number>(DEFAULT_BASE_OCTAVE)
const timbre = ref<PianoTimbre>('piano')
const showLabels = ref<boolean>(true)
const sustainPedal = ref<boolean>(false)
const isMuted = ref<boolean>(false)
const isFullscreen = ref<boolean>(false)
const viewportWidth = ref<number>(typeof window === 'undefined' ? 1280 : window.innerWidth)
const viewportHeight = ref<number>(typeof window === 'undefined' ? 800 : window.innerHeight)
const highlightScale = ref<'none' | ScaleType>('none')
const scaleRoot = ref<NoteName>('C')

const heldMidis = ref<number[]>([])
const sustainedMidis = ref<number[]>([])
const recordedSteps = ref<RecordedStep[]>([])
const isPlaying = ref<boolean>(false)
const playingStepIndex = ref<number>(-1)

const keyboardScrollRef = ref<HTMLElement | null>(null)

let lastRecordTime: number | null = null
let audioCtx: AudioContext | null = null
let masterGain: GainNode | null = null
const activeVoices = new Map<number, ActiveVoice>()
const replayTimers: number[] = []

const pianoKeys = computed(() => buildPianoKeys(baseOctave.value, 2))
const whiteKeys = computed(() => pianoKeys.value.filter((k) => !k.isBlack))
const blackKeys = computed(() => pianoKeys.value.filter((k) => k.isBlack))
const whiteKeyCount = computed(() => whiteKeys.value.length)

const isLandscape = computed(() => viewportWidth.value >= viewportHeight.value)
const isMobilePortrait = computed(() => !isLandscape.value && viewportWidth.value < 768)

const whiteKeyWidth = computed<number>(() => {
  if (isFullscreen.value) {
    const avail = Math.max(360, viewportWidth.value - 32)
    return isMobilePortrait.value ? 42 : Math.max(40, Math.min(76, Math.floor(avail / whiteKeyCount.value)))
  }
  return isMobilePortrait.value ? 38 : 46
})

const blackKeyWidth = computed<number>(() => Math.max(22, Math.round(whiteKeyWidth.value * 0.6)))

const highlightedNotes = computed<Set<NoteName>>(() => {
  if (highlightScale.value === 'none') return new Set()
  return new Set(getScaleNotes(scaleRoot.value, highlightScale.value))
})

const activeDisplay = computed(() => {
  const combined = Array.from(new Set([...heldMidis.value, ...sustainedMidis.value])).sort((a, b) => a - b)
  return combined.length === 0 ? '无' : formatMidiSequence(combined)
})

const ensureAudioContext = (): { ctx: AudioContext; destination: AudioNode } => {
  if (!audioCtx) {
    audioCtx = new AudioContext()
    masterGain = audioCtx.createGain()
    masterGain.gain.setValueAtTime(isMuted.value ? 0 : 1, audioCtx.currentTime)
    masterGain.connect(audioCtx.destination)
  }
  if (!masterGain) {
    masterGain = audioCtx.createGain()
    masterGain.gain.setValueAtTime(isMuted.value ? 0 : 1, audioCtx.currentTime)
    masterGain.connect(audioCtx.destination)
  }
  if (audioCtx.state === 'suspended') void audioCtx.resume()
  return { ctx: audioCtx, destination: masterGain }
}

const applyMuteGain = (): void => {
  if (!audioCtx || !masterGain) return
  masterGain.gain.setTargetAtTime(isMuted.value ? 0 : 1, audioCtx.currentTime, 0.015)
}

const toggleMute = (): void => {
  isMuted.value = !isMuted.value
  applyMuteGain()
}

const triggerVoiceOn = (midi: number): void => {
  const { ctx, destination } = ensureAudioContext()
  const now = ctx.currentTime
  const existing = activeVoices.get(midi)
  if (existing) {
    existing.gain.gain.cancelScheduledValues(now)
    existing.gain.gain.setValueAtTime(0.0001, now)
    existing.osc.stop(now + 0.02)
    activeVoices.delete(midi)
  }

  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  const freq = midiToFrequency(midi)

  if (timbre.value === 'piano') {
    osc.type = 'triangle'
    gain.gain.setValueAtTime(0.001, now)
    gain.gain.exponentialRampToValueAtTime(0.24, now + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.09, now + 0.35)
  } else if (timbre.value === 'rhodes') {
    osc.type = 'sine'
    gain.gain.setValueAtTime(0.001, now)
    gain.gain.exponentialRampToValueAtTime(0.26, now + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.14, now + 0.5)
  } else {
    osc.type = 'sawtooth'
    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(0.12, now + 0.04)
  }

  osc.frequency.setValueAtTime(freq, now)
  osc.connect(gain)
  gain.connect(destination)
  osc.start(now)
  activeVoices.set(midi, { osc, gain, released: false })
}

const triggerVoiceOff = (midi: number): void => {
  const voice = activeVoices.get(midi)
  if (!voice || voice.released || !audioCtx) return
  voice.released = true
  const now = audioCtx.currentTime
  const releaseSec = timbre.value === 'organ' ? 0.06 : 0.28
  voice.gain.gain.cancelScheduledValues(now)
  voice.gain.gain.setValueAtTime(Math.max(voice.gain.gain.value, 0.001), now)
  voice.gain.gain.exponentialRampToValueAtTime(0.0001, now + releaseSec)
  voice.osc.stop(now + releaseSec + 0.02)
  activeVoices.delete(midi)
}

const recordMidiStep = (midi: number): void => {
  const now = performance.now()
  const deltaMs = lastRecordTime === null ? 0 : Math.min(2000, Math.max(80, Math.round(now - lastRecordTime)))
  lastRecordTime = now
  const next = [...recordedSteps.value, { midi, deltaMs }]
  recordedSteps.value = next.length > MAX_RECORDED_STEPS ? next.slice(next.length - MAX_RECORDED_STEPS) : next
}

const pressMidi = (midi: number): void => {
  if (!heldMidis.value.includes(midi)) heldMidis.value = [...heldMidis.value, midi]
  sustainedMidis.value = sustainedMidis.value.filter((m) => m !== midi)
  triggerVoiceOn(midi)
  recordMidiStep(midi)
}

const releaseMidi = (midi: number): void => {
  heldMidis.value = heldMidis.value.filter((m) => m !== midi)
  if (sustainPedal.value) {
    if (!sustainedMidis.value.includes(midi)) sustainedMidis.value = [...sustainedMidis.value, midi]
    return
  }
  triggerVoiceOff(midi)
}

const releasePointerKey = (midi: number): void => {
  if (heldMidis.value.includes(midi)) releaseMidi(midi)
}

const flushSustainedVoices = (): void => {
  const toStop = sustainedMidis.value.filter((m) => !heldMidis.value.includes(m))
  sustainedMidis.value = []
  for (const midi of toStop) triggerVoiceOff(midi)
}

const toggleSustain = (): void => {
  sustainPedal.value = !sustainPedal.value
  if (!sustainPedal.value) flushSustainedVoices()
}

const stopAllVoices = (): void => {
  heldMidis.value = []
  sustainedMidis.value = []
  for (const midi of Array.from(activeVoices.keys())) triggerVoiceOff(midi)
}

const shiftOctave = (delta: number): void => {
  stopAllVoices()
  baseOctave.value = Math.max(MIN_PIANO_OCTAVE, Math.min(MAX_PIANO_OCTAVE, baseOctave.value + delta))
}

const isKeyActive = (midi: number): boolean => heldMidis.value.includes(midi) || sustainedMidis.value.includes(midi)

const isKeyHighlighted = (note: NoteName): boolean => highlightedNotes.value.has(note)

const clearReplayTimers = (): void => {
  for (const id of replayTimers) window.clearTimeout(id)
  replayTimers.length = 0
  playingStepIndex.value = -1
  isPlaying.value = false
}

const clearSequence = (): void => {
  clearReplayTimers()
  recordedSteps.value = []
  lastRecordTime = null
}

const replaySequence = (): void => {
  if (recordedSteps.value.length === 0 || isPlaying.value) return
  clearReplayTimers()
  stopAllVoices()
  isPlaying.value = true
  let elapsed = 0
  for (let i = 0; i < recordedSteps.value.length; i++) {
    const step = recordedSteps.value[i]
    if (i > 0) elapsed += step.deltaMs
    const startTimer = window.setTimeout(() => {
      playingStepIndex.value = i
      triggerVoiceOn(step.midi)
      heldMidis.value = [...heldMidis.value, step.midi]
    }, elapsed)
    const stopTimer = window.setTimeout(() => {
      heldMidis.value = heldMidis.value.filter((m) => m !== step.midi)
      triggerVoiceOff(step.midi)
    }, elapsed + 220)
    replayTimers.push(startTimer, stopTimer)
  }
  const doneTimer = window.setTimeout(() => {
    playingStepIndex.value = -1
    isPlaying.value = false
  }, elapsed + 260)
  replayTimers.push(doneTimer)
}

const syncViewportSize = (): void => {
  viewportWidth.value = window.innerWidth
  viewportHeight.value = window.innerHeight
  if (document.fullscreenElement) isFullscreen.value = true
}

const toggleFullscreen = async (): Promise<void> => {
  if (document.fullscreenElement) {
    try {
      await document.exitFullscreen()
    } catch {
      // ignore exit error
    }
    isFullscreen.value = false
    return
  }
  if (isFullscreen.value) {
    isFullscreen.value = false
    return
  }
  const target = keyboardScrollRef.value?.closest('.tool-stack')
  if (target instanceof HTMLElement && typeof target.requestFullscreen === 'function') {
    try {
      await target.requestFullscreen()
      isFullscreen.value = true
      return
    } catch {
      // Fallback to viewport-fixed piano-first fullscreen when Fullscreen API is blocked
    }
  }
  isFullscreen.value = true
}

const isTypingTarget = (target: EventTarget | null): boolean => {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable
}

const handleKeyDown = (event: KeyboardEvent): void => {
  if (isTypingTarget(event.target) || event.metaKey || event.ctrlKey || event.altKey) return
  if (event.code === 'Space') {
    event.preventDefault()
    if (!event.repeat && !sustainPedal.value) {
      sustainPedal.value = true
    }
    return
  }
  if (event.repeat) return
  const midi = resolveMidiFromKeyboardCode(event.code, baseOctave.value)
  if (midi !== void 0) {
    event.preventDefault()
    pressMidi(midi)
  }
}

const handleKeyUp = (event: KeyboardEvent): void => {
  if (event.code === 'Space') {
    if (sustainPedal.value) {
      sustainPedal.value = false
      flushSustainedVoices()
    }
    return
  }
  const midi = resolveMidiFromKeyboardCode(event.code, baseOctave.value)
  if (midi !== void 0) releaseMidi(midi)
}

onMounted(() => {
  syncViewportSize()
  window.addEventListener('resize', syncViewportSize)
  document.addEventListener('fullscreenchange', syncViewportSize)
  window.addEventListener('keydown', handleKeyDown)
  window.addEventListener('keyup', handleKeyUp)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', syncViewportSize)
  document.removeEventListener('fullscreenchange', syncViewportSize)
  window.removeEventListener('keydown', handleKeyDown)
  window.removeEventListener('keyup', handleKeyUp)
  clearReplayTimers()
  stopAllVoices()
  if (audioCtx) void audioCtx.close()
})
</script>
<style scoped>
.tool-stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.tool-stack.is-fullscreen {
  position: fixed;
  inset: 0;
  z-index: 3000;
  overflow: hidden;
  padding: 12px 16px;
  gap: 0;
  background: rgb(var(--mdui-color-background));
}

.tool-stack.is-fullscreen .piano-stage-card {
  flex: 1 1 auto;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 14px 16px;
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
  align-items: center;
}

.controls-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
}

.octave-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.octave-readout {
  font-family: monospace;
  font-weight: 600;
  min-width: 68px;
  text-align: center;
}

.timbre-select {
  flex: 1 1 180px;
  min-width: 150px;
}

.scale-select {
  flex: 1 1 150px;
  min-width: 130px;
}

.root-select {
  flex: 0 1 110px;
  min-width: 96px;
}

.status-bar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
  font-size: 0.9rem;
}

.hint-text {
  opacity: 0.78;
}

.keyboard-scroll {
  overflow-x: auto;
  margin-top: 12px;
  padding-bottom: 6px;
  -webkit-overflow-scrolling: touch;
}

.tool-stack.is-fullscreen .keyboard-scroll {
  flex: 1 1 auto;
  min-height: 160px;
  display: flex;
  align-items: stretch;
  margin-top: 10px;
  padding-bottom: 4px;
}

.piano-board {
  position: relative;
  height: 196px;
  display: flex;
  user-select: none;
  touch-action: none;
}

.piano-board.is-portrait {
  height: 164px;
}

.tool-stack.is-fullscreen .piano-board {
  height: 100%;
  min-height: 160px;
}

.tool-stack.is-fullscreen.is-landscape .piano-board {
  max-height: 76vh;
}

.tool-stack.is-fullscreen.is-portrait .piano-board {
  max-height: 62vh;
}

.white-key {
  position: relative;
  height: 100%;
  flex-grow: 0;
  flex-shrink: 0;
  background: #fafafa;
  color: #1f2328;
  border: 1px solid #c8cfd8;
  border-radius: 0 0 8px 8px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
  padding-bottom: 10px;
  gap: 2px;
  cursor: pointer;
  transition:
    background-color 0.06s ease,
    transform 0.06s ease;
}

.white-key.is-highlighted {
  background: #e3f0ff;
}

.white-key.is-active {
  background: #cfe3ff;
  transform: translateY(2px);
}

.black-key {
  position: absolute;
  top: 0;
  height: 62%;
  z-index: 2;
  background: #22262c;
  color: #f3f5f8;
  border: 1px solid #121518;
  border-radius: 0 0 6px 6px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
  padding-bottom: 8px;
  cursor: pointer;
  transition:
    background-color 0.06s ease,
    transform 0.06s ease;
}

.black-key.is-highlighted {
  background: #2f4f78;
}

.black-key.is-active {
  background: #4776b8;
  transform: translateY(2px);
}

.key-kbd {
  font-family: monospace;
  font-size: 0.72rem;
  font-weight: 700;
  opacity: 0.7;
}

.key-note {
  font-family: monospace;
  font-size: 0.75rem;
}

.black-kbd {
  font-family: monospace;
  font-size: 0.68rem;
  font-weight: 600;
}

.record-readout {
  font-family: monospace;
  font-size: 0.92rem;
  line-height: 1.6;
  word-break: break-word;
}

.record-tokens {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  font-family: monospace;
}

.record-token {
  padding: 3px 8px;
  border-radius: 6px;
  background: rgba(var(--mdui-color-surface-variant), 0.55);
  font-size: 0.88rem;
  transition:
    background-color 0.08s ease,
    color 0.08s ease,
    transform 0.08s ease;
}

.record-token.is-playing-step {
  background: rgb(var(--mdui-color-primary));
  color: rgb(var(--mdui-color-on-primary));
  font-weight: 700;
  transform: translateY(-1px);
}
</style>
