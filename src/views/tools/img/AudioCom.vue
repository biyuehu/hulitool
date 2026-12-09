<template>
  <div style="display: flex; flex-direction: column; gap: 16px;">
    <mdui-card style="width: 100%; padding: 16px;">
      <h4 style="margin: 0 0 12px;"><strong>Web Audio 节拍器</strong></h4>
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
          <span>BPM：<strong>{{ bpm }}</strong></span>
          <input
            type="range"
            min="40"
            max="240"
            :value="bpm"
            @input="onBpmChange(Number(($event.target as HTMLInputElement).value))"
          >
          <mdui-select
            label="拍号"
            :value="String(beatsPerBar)"
            @change="
              beatsPerBar = Number(($event.target as HTMLInputElement).value);
              currentBeat = 0;
            "
            style="width: 120px;"
          >
            <mdui-menu-item value="2">2/4</mdui-menu-item>
            <mdui-menu-item value="3">3/4</mdui-menu-item>
            <mdui-menu-item value="4">4/4</mdui-menu-item>
            <mdui-menu-item value="6">6/8</mdui-menu-item>
          </mdui-select>
        </div>

        <div style="display: flex; gap: 8px; align-items: center;">
          <span
            v-for="b in beatsPerBar"
            :key="b"
            class="beat-dot"
            :class="{ active: metronomeRunning && currentBeat === b, accent: b === 1 }"
          ></span>
        </div>

        <div>
          <mdui-button variant="filled" :icon="metronomeRunning ? 'stop' : 'play_arrow'" @click="toggleMetronome">
            {{ metronomeRunning ? '停止节拍器' : '启动节拍器' }}
          </mdui-button>
        </div>
      </div>
    </mdui-card>

    <mdui-card style="width: 100%; padding: 16px;">
      <h4 style="margin: 0 0 12px;"><strong>白噪音 / 粉红噪音</strong></h4>
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <div style="display: flex; align-items: center; gap: 16px; flex-wrap: wrap;">
          <mdui-radio-group
            :value="noiseType"
            @change="onNoiseTypeChange(($event.target as HTMLInputElement).value as NoiseType)"
          >
            <mdui-radio value="white">白噪音</mdui-radio>
            <mdui-radio value="pink">粉红噪音</mdui-radio>
          </mdui-radio-group>
          <div style="display: flex; align-items: center; gap: 8px;">
            <span>音量：{{ Math.round(noiseVolume * 100) }}%</span>
            <input
              type="range"
              min="0"
              max="0.5"
              step="0.02"
              :value="noiseVolume"
              @input="onVolumeChange(Number(($event.target as HTMLInputElement).value))"
            >
          </div>
        </div>
        <div>
          <mdui-button variant="filled" :icon="noiseRunning ? 'stop' : 'graphic_eq'" @click="toggleNoise">
            {{ noiseRunning ? '停止噪音' : '播放噪音' }}
          </mdui-button>
        </div>
      </div>
    </mdui-card>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'

type NoiseType = 'white' | 'pink'

const bpm = ref(100)
const beatsPerBar = ref(4)
const currentBeat = ref(0)
const metronomeRunning = ref(false)

const noiseType = ref<NoiseType>('pink')
const noiseVolume = ref(0.15)
const noiseRunning = ref(false)

let audioCtx: AudioContext | null = null
let metronomeTimer = 0
let noiseSource: AudioBufferSourceNode | null = null
let noiseGain: GainNode | null = null

const ensureAudioContext = (): AudioContext => {
  if (!audioCtx) audioCtx = new AudioContext()
  if (audioCtx.state === 'suspended') void audioCtx.resume()
  return audioCtx
}

const playTick = (accent: boolean): void => {
  const ctx = ensureAudioContext()
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(accent ? 1000 : 720, ctx.currentTime)
  gain.gain.setValueAtTime(0.25, ctx.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start()
  osc.stop(ctx.currentTime + 0.06)
}

const stepMetronome = (): void => {
  currentBeat.value = (currentBeat.value % beatsPerBar.value) + 1
  playTick(currentBeat.value === 1)
}

const restartMetronomeTimer = (): void => {
  clearInterval(metronomeTimer)
  metronomeTimer = window.setInterval(stepMetronome, Math.round(60000 / bpm.value))
}

const toggleMetronome = (): void => {
  if (metronomeRunning.value) {
    clearInterval(metronomeTimer)
    metronomeRunning.value = false
    currentBeat.value = 0
    return
  }
  metronomeRunning.value = true
  currentBeat.value = 0
  stepMetronome()
  restartMetronomeTimer()
}

const onBpmChange = (val: number): void => {
  bpm.value = val
  if (metronomeRunning.value) restartMetronomeTimer()
}

const createNoiseBuffer = (ctx: AudioContext, type: NoiseType): AudioBuffer => {
  const length = ctx.sampleRate * 2
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  let b0 = 0
  let b1 = 0
  let b2 = 0
  let b3 = 0
  let b4 = 0
  let b5 = 0
  let b6 = 0
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1
    if (type === 'white') {
      data[i] = white * 0.5
    } else {
      b0 = 0.99886 * b0 + white * 0.0555179
      b1 = 0.99332 * b1 + white * 0.0750759
      b2 = 0.969 * b2 + white * 0.153852
      b3 = 0.8665 * b3 + white * 0.3104856
      b4 = 0.55 * b4 + white * 0.5329522
      b5 = -0.7616 * b5 - white * 0.016898
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06
      b6 = white * 0.115926
    }
  }
  return buffer
}

const stopNoise = (): void => {
  if (noiseSource) {
    noiseSource.stop()
    noiseSource.disconnect()
    noiseSource = null
  }
  if (noiseGain) {
    noiseGain.disconnect()
    noiseGain = null
  }
  noiseRunning.value = false
}

const startNoise = (): void => {
  stopNoise()
  const ctx = ensureAudioContext()
  const source = ctx.createBufferSource()
  source.buffer = createNoiseBuffer(ctx, noiseType.value)
  source.loop = true
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(noiseVolume.value, ctx.currentTime)
  source.connect(gain)
  gain.connect(ctx.destination)
  source.start()
  noiseSource = source
  noiseGain = gain
  noiseRunning.value = true
}

const toggleNoise = (): void => {
  if (noiseRunning.value) stopNoise()
  else startNoise()
}

const onNoiseTypeChange = (val: NoiseType): void => {
  noiseType.value = val
  if (noiseRunning.value) startNoise()
}

const onVolumeChange = (val: number): void => {
  noiseVolume.value = val
  if (noiseGain && audioCtx) noiseGain.gain.setValueAtTime(val, audioCtx.currentTime)
}

onBeforeUnmount(() => {
  clearInterval(metronomeTimer)
  stopNoise()
  if (audioCtx) void audioCtx.close()
})
</script>

<style scoped>
.beat-dot {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background-color: rgba(var(--mdui-color-on-surface), 0.18);
  transition:
    transform 0.08s ease,
    background-color 0.08s ease;
}

.beat-dot.active {
  background-color: rgb(var(--mdui-color-primary));
  transform: scale(1.25);
}

.beat-dot.active.accent {
  background-color: #ff9800;
}
</style>
