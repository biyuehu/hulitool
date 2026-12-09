<template>
  <div style="display: flex; flex-direction: column; gap: 16px;">
    <mdui-card style="width: 100%; padding: 16px;">
      <div
        style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; flex-wrap: wrap; gap: 8px;"
      >
        <h4 style="margin: 0;"><strong>Web Audio 节拍器</strong></h4>
        <div style="display: flex; flex-wrap: wrap; gap: 6px;">
          <mdui-chip v-for="p in BPM_PRESETS" :key="p.label" @click="onBpmChange(p.bpm)">
            {{ p.label }} {{ p.bpm }}
          </mdui-chip>
        </div>
      </div>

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
            style="width: 100px;"
          >
            <mdui-menu-item value="2">2/4</mdui-menu-item>
            <mdui-menu-item value="3">3/4</mdui-menu-item>
            <mdui-menu-item value="4">4/4</mdui-menu-item>
            <mdui-menu-item value="5">5/4</mdui-menu-item>
            <mdui-menu-item value="6">6/8</mdui-menu-item>
            <mdui-menu-item value="7">7/8</mdui-menu-item>
          </mdui-select>
          <mdui-select
            label="音色"
            :value="metronomeTimbre"
            @change="metronomeTimbre = ($event.target as HTMLInputElement).value as TimbreType"
            style="width: 120px;"
          >
            <mdui-menu-item value="sine">电子正弦</mdui-menu-item>
            <mdui-menu-item value="triangle">柔和三角</mdui-menu-item>
            <mdui-menu-item value="woodblock">木鱼敲击</mdui-menu-item>
            <mdui-menu-item value="click">机械嘀嗒</mdui-menu-item>
          </mdui-select>
          <div style="display: flex; align-items: center; gap: 6px;">
            <span>音量</span>
            <input
              type="range"
              min="0.05"
              max="0.8"
              step="0.05"
              :value="metronomeVolume"
              @input="metronomeVolume = Number(($event.target as HTMLInputElement).value)"
            >
          </div>
        </div>

        <div style="display: flex; gap: 8px; align-items: center;">
          <span
            v-for="b in beatsPerBar"
            :key="b"
            class="beat-dot"
            :class="{ active: metronomeRunning && currentBeat === b, accent: b === 1 }"
          ></span>
        </div>

        <div style="display: flex; gap: 10px; flex-wrap: wrap;">
          <mdui-button variant="filled" :icon="metronomeRunning ? 'stop' : 'play_arrow'" @click="toggleMetronome">
            {{ metronomeRunning ? '停止节拍器' : '启动节拍器' }}
          </mdui-button>
          <mdui-button variant="tonal" icon="touch_app" @click="tapTempo">Tap 测速</mdui-button>
        </div>
      </div>
    </mdui-card>

    <mdui-card style="width: 100%; padding: 16px;">
      <div
        style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; flex-wrap: wrap; gap: 8px;"
      >
        <h4 style="margin: 0;"><strong>环境音与多轨噪音混音台</strong></h4>
        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
          <mdui-select
            label="定时关闭"
            :value="String(sleepMinutes)"
            @change="setSleepTimer(Number(($event.target as HTMLInputElement).value))"
            style="width: 130px;"
          >
            <mdui-menu-item value="0">不限时</mdui-menu-item>
            <mdui-menu-item value="15">15 分钟</mdui-menu-item>
            <mdui-menu-item value="30">30 分钟</mdui-menu-item>
            <mdui-menu-item value="60">60 分钟</mdui-menu-item>
          </mdui-select>
          <span v-if="sleepRemainingSec > 0" style="font-family: monospace;">
            剩余 {{ Math.floor(sleepRemainingSec / 60) }}:{{ String(sleepRemainingSec % 60).padStart(2, '0') }}
          </span>
        </div>
      </div>

      <div style="display: flex; flex-direction: column; gap: 10px;">
        <div v-for="track in tracks" :key="track.id" class="track-row">
          <mdui-checkbox
            :checked="track.enabled"
            @change="toggleTrack(track.id, ($event.target as HTMLInputElement).checked)"
            style="min-width: 130px;"
          >
            {{ track.label }}
          </mdui-checkbox>
          <input
            type="range"
            min="0"
            max="0.6"
            step="0.02"
            :value="track.volume"
            style="flex: 1; min-width: 120px;"
            @input="setTrackVolume(track.id, Number(($event.target as HTMLInputElement).value))"
          >
          <span style="min-width: 44px; text-align: right; font-family: monospace;">
            {{ Math.round((track.volume / 0.6) * 100) }}%
          </span>
        </div>
      </div>
    </mdui-card>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, reactive, ref } from 'vue'

type TimbreType = 'sine' | 'triangle' | 'woodblock' | 'click'
type TrackId = 'white' | 'pink' | 'brown' | 'rain' | 'ocean'

interface TrackState {
  id: TrackId
  label: string
  enabled: boolean
  volume: number
}

interface ActiveTrackNodes {
  stop: () => void
  gain: GainNode
}

const BPM_PRESETS = [
  { label: 'Largo', bpm: 50 },
  { label: 'Adagio', bpm: 70 },
  { label: 'Andante', bpm: 90 },
  { label: 'Moderato', bpm: 110 },
  { label: 'Allegro', bpm: 130 },
  { label: 'Presto', bpm: 170 },
]

const bpm = ref(100)
const beatsPerBar = ref(4)
const currentBeat = ref(0)
const metronomeRunning = ref(false)
const metronomeTimbre = ref<TimbreType>('woodblock')
const metronomeVolume = ref(0.3)

const tracks = reactive<TrackState[]>([
  { id: 'white', label: '白噪音', enabled: false, volume: 0.16 },
  { id: 'pink', label: '粉红噪音', enabled: false, volume: 0.22 },
  { id: 'brown', label: '棕色噪音', enabled: false, volume: 0.28 },
  { id: 'rain', label: '雨声环境', enabled: false, volume: 0.26 },
  { id: 'ocean', label: '海浪潮汐', enabled: false, volume: 0.26 },
])

const sleepMinutes = ref(0)
const sleepRemainingSec = ref(0)

let audioCtx: AudioContext | null = null
let metronomeTimer = 0
let sleepTimer = 0
let tapTimes: number[] = []
const activeTracks = new Map<TrackId, ActiveTrackNodes>()

const ensureAudioContext = (): AudioContext => {
  if (!audioCtx) audioCtx = new AudioContext()
  if (audioCtx.state === 'suspended') void audioCtx.resume()
  return audioCtx
}

const playTick = (accent: boolean): void => {
  const ctx = ensureAudioContext()
  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  const vol = metronomeVolume.value
  if (metronomeTimbre.value === 'woodblock') {
    osc.type = 'sine'
    osc.frequency.setValueAtTime(accent ? 1180 : 860, now)
    osc.frequency.exponentialRampToValueAtTime(accent ? 620 : 480, now + 0.045)
  } else if (metronomeTimbre.value === 'click') {
    osc.type = 'square'
    osc.frequency.setValueAtTime(accent ? 1400 : 950, now)
  } else {
    osc.type = metronomeTimbre.value
    osc.frequency.setValueAtTime(accent ? 1000 : 720, now)
  }
  const duration = metronomeTimbre.value === 'click' ? 0.025 : 0.06
  gain.gain.setValueAtTime(vol, now)
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(now)
  osc.stop(now + duration)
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
  bpm.value = Math.min(240, Math.max(40, val))
  if (metronomeRunning.value) restartMetronomeTimer()
}

const tapTempo = (): void => {
  const now = performance.now()
  if (tapTimes.length > 0 && now - tapTimes[tapTimes.length - 1] > 2000) tapTimes = []
  tapTimes.push(now)
  if (tapTimes.length > 6) tapTimes.shift()
  if (tapTimes.length >= 2) {
    const avgMs = (tapTimes[tapTimes.length - 1] - tapTimes[0]) / (tapTimes.length - 1)
    onBpmChange(Math.round(60000 / avgMs))
  }
}

const createNoiseBuffer = (ctx: AudioContext, id: TrackId): AudioBuffer => {
  const length = ctx.sampleRate * 3
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  let b0 = 0
  let b1 = 0
  let b2 = 0
  let b3 = 0
  let b4 = 0
  let b5 = 0
  let b6 = 0
  let lastOut = 0
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1
    if (id === 'white') {
      data[i] = white * 0.45
    } else if (id === 'brown') {
      lastOut = (lastOut + 0.02 * white) / 1.02
      data[i] = lastOut * 2.6
    } else {
      b0 = 0.99886 * b0 + white * 0.0555179
      b1 = 0.99332 * b1 + white * 0.0750759
      b2 = 0.969 * b2 + white * 0.153852
      b3 = 0.8665 * b3 + white * 0.3104856
      b4 = 0.55 * b4 + white * 0.5329522
      b5 = -0.7616 * b5 - white * 0.016898
      const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.055
      b6 = white * 0.115926
      data[i] = id === 'rain' && Math.random() < 0.002 ? pink + (Math.random() - 0.5) * 0.25 : pink
    }
  }
  return buffer
}

const startTrack = (track: TrackState): void => {
  const ctx = ensureAudioContext()
  const source = ctx.createBufferSource()
  source.buffer = createNoiseBuffer(ctx, track.id)
  source.loop = true
  const masterGain = ctx.createGain()
  masterGain.gain.setValueAtTime(track.volume, ctx.currentTime)

  const extras: AudioNode[] = []
  let head: AudioNode = source

  if (track.id === 'rain') {
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = 1200
    filter.Q.value = 0.7
    head.connect(filter)
    head = filter
    extras.push(filter)
  } else if (track.id === 'ocean') {
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 500
    const waveGain = ctx.createGain()
    waveGain.gain.value = 0.55
    const lfo = ctx.createOscillator()
    lfo.frequency.value = 0.12
    const lfoDepth = ctx.createGain()
    lfoDepth.gain.value = 0.42
    lfo.connect(lfoDepth)
    lfoDepth.connect(waveGain.gain)
    head.connect(filter)
    filter.connect(waveGain)
    head = waveGain
    lfo.start()
    extras.push(filter, waveGain, lfoDepth)
    activeTracks.set(track.id, {
      gain: masterGain,
      stop: () => {
        source.stop()
        lfo.stop()
        source.disconnect()
        lfo.disconnect()
        for (const node of extras) node.disconnect()
        masterGain.disconnect()
      },
    })
    head.connect(masterGain)
    masterGain.connect(ctx.destination)
    source.start()
    return
  }

  head.connect(masterGain)
  masterGain.connect(ctx.destination)
  source.start()
  activeTracks.set(track.id, {
    gain: masterGain,
    stop: () => {
      source.stop()
      source.disconnect()
      for (const node of extras) node.disconnect()
      masterGain.disconnect()
    },
  })
}

const stopTrack = (id: TrackId): void => {
  const active = activeTracks.get(id)
  if (!active) return
  active.stop()
  activeTracks.delete(id)
}

const toggleTrack = (id: TrackId, checked: boolean): void => {
  const track = tracks.find((t) => t.id === id)
  if (!track) return
  track.enabled = checked
  if (checked) startTrack(track)
  else stopTrack(id)
}

const setTrackVolume = (id: TrackId, vol: number): void => {
  const track = tracks.find((t) => t.id === id)
  if (!track) return
  track.volume = vol
  const active = activeTracks.get(id)
  if (active && audioCtx) active.gain.gain.setValueAtTime(vol, audioCtx.currentTime)
}

const stopAll = (): void => {
  clearInterval(metronomeTimer)
  metronomeRunning.value = false
  currentBeat.value = 0
  for (const track of tracks) {
    track.enabled = false
    stopTrack(track.id)
  }
}

const setSleepTimer = (minutes: number): void => {
  sleepMinutes.value = minutes
  clearInterval(sleepTimer)
  if (minutes <= 0) {
    sleepRemainingSec.value = 0
    return
  }
  sleepRemainingSec.value = minutes * 60
  sleepTimer = window.setInterval(() => {
    sleepRemainingSec.value--
    if (sleepRemainingSec.value <= 0) {
      clearInterval(sleepTimer)
      sleepMinutes.value = 0
      stopAll()
    }
  }, 1000)
}

onBeforeUnmount(() => {
  clearInterval(sleepTimer)
  stopAll()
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

.track-row {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
</style>
