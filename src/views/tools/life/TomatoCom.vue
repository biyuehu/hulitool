<template>
  <div class="tomato-shell">
    <div class="tomato-main-grid">
      <mdui-card class="panel-card">
        <h4 class="card-heading">番茄参数与控制</h4>
        <div class="field-row">
          <mdui-text-field
            label="番茄时长（分钟）"
            type="number"
            maxlength="6"
            :value="String(tomatoDuration)"
            @input="tomatoDuration = Math.max(1, Number(($event.target as HTMLInputElement).value) || 25)"
          ></mdui-text-field>
          <mdui-text-field
            label="休息时长（分钟）"
            type="number"
            maxlength="6"
            :value="String(restDuration)"
            @input="restDuration = Math.max(1, Number(($event.target as HTMLInputElement).value) || 5)"
          ></mdui-text-field>
        </div>

        <div class="preset-row">
          <mdui-chip @click="applyDurationPreset(25, 5)">经典 25/5</mdui-chip>
          <mdui-chip @click="applyDurationPreset(50, 10)">深度 50/10</mdui-chip>
        </div>

        <div class="control-footer">
          <mdui-checkbox :checked="autoTomato" @change="autoTomato = ($event.target as HTMLInputElement).checked">
            自动开始下一番茄
          </mdui-checkbox>

          <div class="action-buttons">
            <mdui-button v-if="state === STATE.STOP" variant="filled" icon="access_alarm" @click="startTomato">
              开始专注
            </mdui-button>
            <template v-else>
              <mdui-button variant="tonal" :icon="paused ? 'play_arrow' : 'pause'" @click="togglePause">
                {{ paused ? '继续' : '暂停' }}
              </mdui-button>
              <mdui-button variant="elevated" icon="stop" @click="stopTomato()">停止</mdui-button>
            </template>
          </div>
        </div>
      </mdui-card>

      <mdui-card ref="statusCardRef" class="panel-card status-card" :class="{ 'is-fullscreen': isFullscreen }">
        <div class="status-top">
          <span class="status-badge" :style="{ color: state === STATE.WORK ? 'orange' : 'lightgreen' }">{{
            statusLabel
          }}</span>
          <div class="status-top-right">
            <span class="completed-count">已完成：<strong>{{ tomatoes }}</strong> 个番茄</span>
            <mdui-tooltip :content="isFullscreen ? '退出全屏' : '全屏显示'">
              <mdui-button-icon
                :icon="isFullscreen ? 'fullscreen_exit' : 'fullscreen'"
                @click="toggleFullscreen"
              ></mdui-button-icon>
            </mdui-tooltip>
          </div>
        </div>

        <div class="timer-display" :style="{ color: state === STATE.WORK ? 'orange' : 'lightgreen' }">
          {{ state === STATE.STOP ? `${String(tomatoDuration).padStart(2, '0')}:00` : displayTime }}
        </div>

        <p class="status-sub">
          {{
            state === STATE.STOP
              ? '设定时长后点击“开始专注”启动计时'
              : state === STATE.WORK
                ? paused
                  ? '专注已暂停'
                  : '专注进行中，避免切换无关任务'
                : paused
                  ? '休息已暂停'
                  : '休息时段，活动眼睛与身体'
          }}
        </p>

        <div v-if="isFullscreen" class="fullscreen-actions">
          <mdui-button v-if="state === STATE.STOP" variant="filled" icon="access_alarm" @click="startTomato">
            开始专注
          </mdui-button>
          <template v-else>
            <mdui-button variant="tonal" :icon="paused ? 'play_arrow' : 'pause'" @click="togglePause">
              {{ paused ? '继续' : '暂停' }}
            </mdui-button>
            <mdui-button variant="elevated" icon="stop" @click="stopTomato()">停止</mdui-button>
          </template>
        </div>
      </mdui-card>
    </div>

    <mdui-card class="panel-card">
      <h3 class="card-heading">什么是番茄？</h3>
      <div class="mdui-prose">
        <p>
          <i>番茄工作法是简单易行的时间管理方法。</i>
          <i
            >使用番茄工作法，选择一个待完成的任务，将番茄时间设为25分钟，专注工作，中途不允许做任何与该任务无关的事，直到番茄时钟响起，然后进行短暂休息一下（5分钟就行），然后再开始下一个番茄。每4个番茄时段多休息一会儿。</i
          >
          <i>番茄工作法极大地提高了工作的效率，还会有意想不到的成就感。</i>
        </p>

        <h4>番茄工作法流程</h4>
        <ol>
          <li>每天开始的时候规划这一天要完成的几项任务，将任务逐项写在列表里（或记在软件的清单里）</li>
          <li>设定你的番茄钟（定时器、软件、闹钟等），时间是25分钟。</li>
          <li>开始完成第一项任务，直到番茄钟响铃或提醒（25分钟到）。</li>
          <li>停止工作，并在列表里该项任务后画个X。</li>
          <li>休息3~5分钟，活动、喝水、方便等等。</li>
          <li>开始下一个番茄钟，继续该任务。一直循环下去，直到完成该任务，并在列表里将该任务划掉。</li>
          <li>每四个番茄钟后，休息25分钟。</li>
        </ol>
        <h4 class="caution-title">注意事项</h4>
        <ul>
          <li>在某个番茄钟的过程里，如果突然想起要做什么事情</li>
          <li>
            非得马上做不可的话，停止这个番茄钟并宣告它作废（哪怕还剩5分钟就结束了），去完成这件事情，之后再重新开始同一个番茄钟；
          </li>
          <li>
            不是必须马上去做的话，在列表里该项任务后面标记一个逗号（表示打扰），并将这件事记在另一个列表里（比如叫“计划外事件”），然后接着完成这个番茄钟。
          </li>
        </ul>
      </div>
    </mdui-card>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

enum STATE {
  STOP,
  WORK,
  REST,
}

const tomatoDuration = ref(25)
const restDuration = ref(5)
const autoTomato = ref(true)
const tomatoes = ref(0)
const state = ref<STATE>(STATE.STOP)
const paused = ref(false)
const timer = ref<number | undefined>(undefined)
const timeRemaining = ref(0)
const statusCardRef = ref<HTMLElement | null>(null)
const isFullscreen = ref(false)
let audioCtx: AudioContext | null = null

const getAudioContext = (): AudioContext | null => {
  const AudioCtx =
    window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AudioCtx) return null
  if (!audioCtx) audioCtx = new AudioCtx()
  if (audioCtx.state === 'suspended') void audioCtx.resume()
  return audioCtx
}

const playCue = (type: 'work' | 'rest'): void => {
  const ctx = getAudioContext()
  if (!ctx) return
  const notes =
    type === 'work'
      ? [
          { freq: 523.25, offset: 0, duration: 0.14 },
          { freq: 659.25, offset: 0.14, duration: 0.14 },
          { freq: 783.99, offset: 0.28, duration: 0.28 },
        ]
      : [
          { freq: 659.25, offset: 0, duration: 0.18 },
          { freq: 523.25, offset: 0.2, duration: 0.2 },
          { freq: 392.0, offset: 0.42, duration: 0.34 },
        ]
  const now = ctx.currentTime
  for (const n of notes) {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = type === 'work' ? 'triangle' : 'sine'
    osc.frequency.setValueAtTime(n.freq, now + n.offset)
    gain.gain.setValueAtTime(0.0001, now + n.offset)
    gain.gain.exponentialRampToValueAtTime(0.18, now + n.offset + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + n.offset + n.duration)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now + n.offset)
    osc.stop(now + n.offset + n.duration + 0.02)
  }
}

const syncFullscreenState = (): void => {
  isFullscreen.value = Boolean(document.fullscreenElement && document.fullscreenElement === statusCardRef.value)
}

const toggleFullscreen = async (): Promise<void> => {
  const el = statusCardRef.value
  if (!el) return
  if (document.fullscreenElement === el) {
    await document.exitFullscreen()
  } else if (el.requestFullscreen) {
    await el.requestFullscreen()
  }
}

const displayTime = computed(() => {
  const minutes = Math.floor(timeRemaining.value / 60)
  const seconds = timeRemaining.value % 60
  return `${String(minutes).padStart(2, '0')}:${seconds < 10 ? '0' : ''}${seconds}`
})

const statusLabel = computed(() => {
  if (state.value === STATE.STOP) return '已停止'
  if (state.value === STATE.WORK) return paused.value ? '专注暂停' : '专注中'
  return paused.value ? '休息暂停' : '休息中'
})

const clearTimer = (): void => {
  if (timer.value !== undefined) {
    clearInterval(timer.value)
    timer.value = undefined
  }
}

const updateTimer = (): void => {
  clearTimer()
  timer.value = window.setInterval(() => {
    if (paused.value) return
    timeRemaining.value--
    if (timeRemaining.value <= 0) {
      stopTomato(true)
    }
  }, 1000)
}

const startTomato = (): void => {
  paused.value = false
  state.value = STATE.WORK
  timeRemaining.value = Math.max(1, tomatoDuration.value) * 60
  playCue('work')
  updateTimer()
}

const startRest = (): void => {
  paused.value = false
  state.value = STATE.REST
  timeRemaining.value = Math.max(1, restDuration.value) * 60
  playCue('rest')
  updateTimer()
}

const togglePause = (): void => {
  if (state.value === STATE.STOP) return
  paused.value = !paused.value
}

const stopTomato = (complete = false): void => {
  clearTimer()
  paused.value = false
  if (complete && state.value === STATE.WORK) {
    tomatoes.value++
  }
  if (autoTomato.value && complete) {
    if (state.value === STATE.REST) {
      startTomato()
      return
    }
    if (state.value === STATE.WORK) {
      startRest()
      return
    }
  }
  state.value = STATE.STOP
  timeRemaining.value = 0
}

const applyDurationPreset = (workMin: number, restMin: number): void => {
  tomatoDuration.value = workMin
  restDuration.value = restMin
}

onMounted(() => {
  document.addEventListener('fullscreenchange', syncFullscreenState)
})

onBeforeUnmount(() => {
  document.removeEventListener('fullscreenchange', syncFullscreenState)
  clearTimer()
  if (audioCtx) {
    void audioCtx.close()
    audioCtx = null
  }
})
</script>

<style scoped>
.tomato-shell {
  margin-top: 8px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.tomato-main-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
  gap: 14px;
  align-items: stretch;
}

.panel-card {
  width: 100%;
  padding: 18px;
}

.card-heading {
  margin: 0 0 12px;
  font-weight: 600;
}

.field-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 12px;
}

.preset-row {
  margin-top: 10px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.control-footer {
  margin-top: 14px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.action-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.status-card {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  gap: 10px;
}

.status-top {
  width: 100%;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.status-top-right {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.status-badge {
  font-size: 0.82rem;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(var(--mdui-color-surface-container), 0.8);
}

.status-badge.is-rest {
  color: #6d5377;
  background: rgba(var(--mdui-color-tertiary-container), 0.75);
}

.completed-count {
  font-size: 0.9rem;
}

.timer-display {
  font-family: monospace;
  font-size: clamp(2.6rem, 6vw, 3.8rem);
  font-weight: 800;
  line-height: 1.1;
  color: #1a1c1e;
}

.status-sub {
  margin: 0;
  font-size: 0.86rem;
  opacity: 0.78;
}

.status-card.is-fullscreen {
  background-color: rgb(var(--mdui-color-surface));
  padding: 28px 36px;
  gap: 20px;
  justify-content: space-between;
}

.status-card.is-fullscreen .timer-display {
  font-size: clamp(5rem, 16vw, 11rem);
}

.status-card.is-fullscreen .status-sub {
  font-size: 1.05rem;
}

.fullscreen-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
}

.caution-title {
  color: #ba1a1a;
}
</style>
