<template>
  <div class="cockpit-view">
    <div class="driver-seat">
      <div class="cabin-bar">
        <div class="bar-left">
          <span class="pill" :class="state.phase">{{ phaseLabel }}</span>
          <span class="chip">场景 {{ state.cueCount }}/{{ state.targetCueCount }}</span>
        </div>
        <div class="bar-right">
          <button
            v-if="state.phase !== 'intro' && state.phase !== 'running' && state.phase !== 'finishing'"
            type="button"
            class="btn-start"
            @click="startSimulation"
          >
            {{ state.phase === 'idle' ? '开始模拟' : '重新开始' }}
          </button>
          <template v-else>
            <button type="button" class="btn-sub" @click="replayVoice">重播语音</button>
            <button type="button" class="btn-sub" @click="abortSimulation">终止</button>
          </template>
        </div>
      </div>

      <div class="speech-box" :class="{ fail: state.phase === 'failed', pass: state.phase === 'passed' }">
        <div class="speech-tag">语音播报</div>
        <div class="speech-main">{{ state.promptText }}</div>
      </div>

      <!-- 组合仪表盘 -->
      <div class="gauge-panel">
        <div class="gauge-row">
          <div class="turn-lamp left" :class="{ lit: state.turnLeftOn }">◀</div>

          <div class="center-icons">
            <div class="ic" :class="{ lit: state.mainLight === 'high', blue: state.mainLight === 'high' }">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7 6a6 6 0 0 0 0 12h2V6H7Z" fill="none" stroke="currentColor" stroke-width="2" />
                <path d="M12 7h9M12 12h9M12 17h9" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
              </svg>
              <span>远光</span>
            </div>

            <div class="ic" :class="{ lit: state.mainLight === 'position', amber: state.mainLight === 'position' }">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="8" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2" />
                <circle cx="16" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2" />
                <path d="M12 5v14" stroke="currentColor" stroke-width="2" />
              </svg>
              <span>示廓</span>
            </div>

            <div class="ic" :class="{ lit: isLowOrAuto, green: isLowOrAuto }">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M8 6a6 6 0 0 0 0 12h2V6H8Z" fill="none" stroke="currentColor" stroke-width="2" />
                <path
                  d="M13 8l7-2.5M13 12h8M13 16l7 2.5"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                />
              </svg>
              <span>近光</span>
            </div>

            <div class="ic" :class="{ lit: state.mainLight === 'auto', green: state.mainLight === 'auto' }">
              <span class="auto-badge">AUTO</span>
              <span>自动</span>
            </div>

            <div class="ic" :class="{ lit: state.fogOn, amber: state.fogOn }">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7 6a5.5 5.5 0 0 0 0 11h2V6H7Z" fill="none" stroke="currentColor" stroke-width="2" />
                <path
                  d="M12 8c2 0 2 2 4 2s2-2 4-2M12 12c2 0 2 2 4 2s2-2 4-2M12 16c2 0 2 2 4 2s2-2 4-2"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  fill="none"
                />
              </svg>
              <span>雾灯</span>
            </div>

            <div class="ic" :class="{ lit: state.hazardOn, red: state.hazardOn }">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M12 4L3 20h18L12 4Z"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linejoin="round"
                />
                <path d="M12 10v5M12 17.5v.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
              </svg>
              <span>双闪</span>
            </div>
          </div>

          <div class="turn-lamp right" :class="{ lit: state.turnRightOn }">▶</div>
        </div>
      </div>

      <!-- 驾驶位视角：方向盘左侧转向柱拨杆（上推右转/下拉左转/前推远光常亮/后拉近光或瞬时闪光 + 外侧挡位旋钮） + 正前方方向盘与双闪键 -->
      <div class="driving-stage">
        <div class="left-stalk-assembly">
          <div class="column-shroud"></div>

          <!-- 拨杆本体：上推右转、下拉左转、前推远光常亮、后拉回位/瞬时远光 -->
          <div class="stalk-lever-body" :class="stalkPoseClass">
            <button type="button" class="stalk-zone zone-up" title="向上拨：右转向灯" @click="toggleTurn('right')">
              ↑
            </button>
            <button type="button" class="stalk-zone zone-push" title="向前推：远光灯" @click="pushHighBeam">
              推远光
            </button>
            <button
              type="button"
              class="stalk-zone zone-pull"
              title="向后拉：回近光 / 瞬时远光提示"
              @click="pullStalkBack"
            >
              拉回/闪
            </button>
            <button type="button" class="stalk-zone zone-down" title="向下拨：左转向灯" @click="toggleTurn('left')">
              ↓
            </button>

            <!-- 拨杆外侧旋转开关：OFF / AUTO / 示宽灯 / 近光灯 -->
            <div class="outer-collar-knob">
              <div class="collar-rotor" :class="`collar-${state.mainLight}`">
                <span class="collar-mark"></span>
              </div>
              <div class="collar-ticks">
                <button type="button" :class="{ active: state.mainLight === 'off' }" @click="setMainLight('off')">
                  OFF
                </button>
                <button type="button" :class="{ active: state.mainLight === 'auto' }" @click="setMainLight('auto')">
                  AUTO
                </button>
                <button
                  type="button"
                  :class="{ active: state.mainLight === 'position' }"
                  @click="setMainLight('position')"
                >
                  示宽
                </button>
                <button type="button" :class="{ active: state.mainLight === 'low' }" @click="setMainLight('low')">
                  近光
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- 正前方方向盘与气囊盖中央红色三角双闪开关 -->
        <div class="steering-wheel-wrap">
          <div class="wheel-rim">
            <div class="wheel-inner-ring">
              <div class="wheel-spoke-left"></div>
              <div class="wheel-spoke-right"></div>
              <div class="wheel-spoke-bottom"></div>
              <div class="airbag-boss">
                <button
                  type="button"
                  class="hazard-switch"
                  :class="{ latched: state.hazardOn }"
                  aria-label="危险报警闪光灯开关"
                  @click="toggleHazard"
                >
                  <span class="tri">▲</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- 雾灯开关 -->
        <div class="right-fog-wrap">
          <button
            type="button"
            class="fog-key"
            :class="{ engaged: state.fogOn }"
            aria-label="雾灯开关"
            @click="toggleFog"
          >
            <span class="fog-led"></span>
            <span>雾灯</span>
          </button>
        </div>
      </div>

      <div v-if="state.logs.length > 0" class="log-box">
        <div v-for="(line, idx) in state.logs" :key="idx" class="log-entry">{{ line }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref } from 'vue'
import {
  EXAM_VOICE_SCRIPTS,
  formatFailBroadcast,
  INITIAL_SIM_STATE,
  isAllLightsOff,
  LIGHT_BROADCAST_CUES,
  type LightSimulatorState,
  type MainLightMode,
  pickRandomCueIndex,
  speakBroadcast,
} from '@/core/lightExam'

const state = reactive<LightSimulatorState>({ ...INITIAL_SIM_STATE })
const stalkPulse = ref<'none' | 'push' | 'pull'>('none')
let prevSnapshot: LightSimulatorState = { ...INITIAL_SIM_STATE }
let stepTimer: number | undefined
let pulseTimer: number | undefined

const clearStepTimer = (): void => {
  if (stepTimer !== undefined && typeof window !== 'undefined') {
    window.clearTimeout(stepTimer)
    stepTimer = undefined
  }
}

const clearPulseTimer = (): void => {
  if (pulseTimer !== undefined && typeof window !== 'undefined') {
    window.clearTimeout(pulseTimer)
    pulseTimer = undefined
  }
}

const isLowOrAuto = computed(() => state.mainLight === 'low' || state.mainLight === 'auto')

const stalkPoseClass = computed(() => {
  if (state.turnRightOn) return 'pose-right'
  if (state.turnLeftOn) return 'pose-left'
  if (stalkPulse.value === 'push' || state.mainLight === 'high') return 'pose-push'
  if (stalkPulse.value === 'pull') return 'pose-pull'
  return ''
})

const phaseLabel = computed(() => {
  switch (state.phase) {
    case 'intro':
      return '考前播报'
    case 'running':
      return '模拟中'
    case 'finishing':
      return '收尾关灯'
    case 'failed':
      return '考试不合格'
    case 'passed':
      return '考试结束'
    default:
      return '待机'
  }
})

const cloneState = (): LightSimulatorState => ({
  ...state,
  logs: [...state.logs],
})

const triggerFail = (reason: string): void => {
  clearStepTimer()
  const voiceLine = formatFailBroadcast(reason)
  state.phase = 'failed'
  state.running = false
  state.failed = true
  state.failReason = voiceLine
  state.score = 0
  state.promptText = voiceLine
  state.logs.unshift(`[不合格] ${voiceLine}`)
  speakBroadcast(voiceLine)
}

const evaluateAndAdvance = (): void => {
  if (!state.running || state.failed) return

  if (state.phase === 'finishing') {
    if (!isAllLightsOff(state)) {
      triggerFail(EXAM_VOICE_SCRIPTS.notClosedFail)
      return
    }
    state.phase = 'passed'
    state.running = false
    state.promptText = EXAM_VOICE_SCRIPTS.passed
    state.logs.unshift(`[通过] ${EXAM_VOICE_SCRIPTS.passed}`)
    speakBroadcast(EXAM_VOICE_SCRIPTS.passed)
    return
  }

  const cue = LIGHT_BROADCAST_CUES[state.promptIndex] ?? LIGHT_BROADCAST_CUES[0]
  const res = cue.check(cloneState(), prevSnapshot)
  if (!res.ok) {
    triggerFail(res.reason)
    return
  }

  state.completedCount += 1
  state.logs.unshift(`[正确] ${cue.text}`)
  dispatchNextCue()
}

const scheduleAutoStep = (): void => {
  clearStepTimer()
  if (typeof window === 'undefined') return
  stepTimer = window.setTimeout(() => {
    evaluateAndAdvance()
  }, state.responseWindowSec * 1000)
}

const dispatchNextCue = (): void => {
  if (!state.running || state.failed) return
  if (state.cueCount >= state.targetCueCount) {
    state.phase = 'finishing'
    state.promptText = EXAM_VOICE_SCRIPTS.finishCue
    prevSnapshot = cloneState()
    speakBroadcast(EXAM_VOICE_SCRIPTS.finishCue, () => {
      if (!state.running || state.failed) return
      state.cueSpokenAt = Date.now()
      scheduleAutoStep()
    })
    return
  }

  const nextIdx = pickRandomCueIndex(state.promptIndex, LIGHT_BROADCAST_CUES.length)
  const cue = LIGHT_BROADCAST_CUES[nextIdx] ?? LIGHT_BROADCAST_CUES[0]
  prevSnapshot = cloneState()
  state.phase = 'running'
  state.cueCount += 1
  state.promptIndex = nextIdx
  state.promptText = cue.text
  state.highBeamFlashCount = 0
  state.cueStartedAt = Date.now()

  speakBroadcast(cue.text, () => {
    if (!state.running || state.failed) return
    state.cueSpokenAt = Date.now()
    scheduleAutoStep()
  })
}

const startSimulation = (): void => {
  clearStepTimer()
  Object.assign(state, {
    ...INITIAL_SIM_STATE,
    phase: 'intro',
    running: true,
    failed: false,
    failReason: '',
    cueCount: 0,
    targetCueCount: 5,
    promptText: EXAM_VOICE_SCRIPTS.intro,
    lastActionLabel: '开始模拟',
    score: 100,
    completedCount: 0,
    logs: [],
  })
  prevSnapshot = cloneState()

  speakBroadcast(EXAM_VOICE_SCRIPTS.intro, () => {
    if (!state.running || state.failed) return
    dispatchNextCue()
  })
}

const replayVoice = (): void => {
  if (!state.running || state.failed) return
  speakBroadcast(state.promptText)
}

const abortSimulation = (): void => {
  clearStepTimer()
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel()
  }
  Object.assign(state, {
    ...INITIAL_SIM_STATE,
    logs: state.logs,
  })
}

const checkPrematureAction = (): boolean => {
  if (state.phase === 'intro') {
    triggerFail('语音播报期间抢先操作')
    return true
  }
  if (state.phase === 'running' && state.cueSpokenAt <= state.cueStartedAt) {
    triggerFail('语音指令尚未播报完毕抢先操作')
    return true
  }
  return false
}

const setMainLight = (mode: MainLightMode): void => {
  if (checkPrematureAction()) return
  state.mainLight = mode
}

const toggleHazard = (): void => {
  if (checkPrematureAction()) return
  state.hazardOn = !state.hazardOn
}

const toggleFog = (): void => {
  if (checkPrematureAction()) return
  state.fogOn = !state.fogOn
}

const toggleTurn = (side: 'left' | 'right'): void => {
  if (checkPrematureAction()) return
  if (side === 'left') {
    state.turnLeftOn = !state.turnLeftOn
    if (state.turnLeftOn) state.turnRightOn = false
  } else {
    state.turnRightOn = !state.turnRightOn
    if (state.turnRightOn) state.turnLeftOn = false
  }
}

const pulseStalk = (kind: 'push' | 'pull'): void => {
  stalkPulse.value = kind
  clearPulseTimer()
  if (typeof window !== 'undefined') {
    pulseTimer = window.setTimeout(() => {
      stalkPulse.value = 'none'
    }, 180)
  }
}

const pushHighBeam = (): void => {
  if (checkPrematureAction()) return
  state.mainLight = 'high'
  pulseStalk('push')
}

const pullStalkBack = (): void => {
  if (checkPrematureAction()) return
  if (state.mainLight === 'high') {
    state.mainLight = 'low'
    state.highBeamFlashCount += 1
    pulseStalk('pull')
    return
  }
  state.highBeamFlashCount += 1
  if (state.mainLight === 'off' || state.mainLight === 'position') {
    state.mainLight = 'low'
  }
  pulseStalk('pull')
}

onBeforeUnmount(() => {
  clearStepTimer()
  clearPulseTimer()
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel()
  }
})
</script>

<style scoped>
.cockpit-view {
  width: 100%;
  user-select: none;
  -webkit-user-select: none;
}

.driver-seat {
  border-radius: 22px;
  padding: 18px;
  background:
    radial-gradient(circle at 50% 68%, rgba(56, 72, 96, 0.28), transparent 62%),
    linear-gradient(180deg, #131820 0%, #090c11 100%);
  color: #f1f5f9;
  border: 1px solid rgba(148, 163, 184, 0.2);
  display: flex;
  flex-direction: column;
  gap: 14px;
  user-select: none;
  -webkit-user-select: none;
}

.cabin-bar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}

.bar-left,
.bar-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.pill,
.chip {
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.76rem;
  font-weight: 700;
  background: rgba(255, 255, 255, 0.08);
}

.pill.failed {
  background: rgba(239, 68, 68, 0.25);
  color: #fca5a5;
}

.pill.running,
.pill.passed {
  background: rgba(34, 197, 94, 0.22);
  color: #86efac;
}

.btn-start {
  padding: 7px 14px;
  border-radius: 10px;
  border: 0;
  background: #38bdf8;
  color: #08121e;
  font-weight: 700;
  font-size: 0.84rem;
  cursor: pointer;
}

.btn-sub {
  padding: 7px 12px;
  border-radius: 10px;
  border: 1px solid rgba(148, 163, 184, 0.32);
  background: rgba(255, 255, 255, 0.05);
  color: #e2e8f0;
  font-size: 0.8rem;
  cursor: pointer;
}

.speech-box {
  padding: 12px 16px;
  border-radius: 14px;
  background: rgba(15, 23, 42, 0.85);
  border: 1px solid rgba(148, 163, 184, 0.22);
}

.speech-box.fail {
  border-color: rgba(248, 113, 113, 0.75);
  background: rgba(127, 29, 29, 0.38);
}

.speech-box.pass {
  border-color: rgba(74, 222, 128, 0.75);
  background: rgba(20, 83, 45, 0.36);
}

.speech-tag {
  font-size: 0.72rem;
  color: #94a3b8;
  margin-bottom: 3px;
}

.speech-main {
  font-size: 1.06rem;
  font-weight: 700;
  line-height: 1.45;
}

/* 组合仪表盘 */
.gauge-panel {
  border-radius: 18px;
  padding: 10px 16px;
  background: #06090e;
  border: 2px solid #232d3d;
  box-shadow: inset 0 2px 12px rgba(0, 0, 0, 0.8);
}

.gauge-row {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 12px;
}

.turn-lamp {
  font-size: 1.3rem;
  line-height: 1;
  color: #263040;
  padding: 4px 8px;
}

.turn-lamp.lit {
  color: #22c55e;
  text-shadow: 0 0 12px rgba(34, 197, 94, 0.75);
}

.center-icons {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}

.ic {
  min-width: 48px;
  padding: 4px 6px;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  font-size: 0.68rem;
  color: #2c3748;
}

.ic svg {
  width: 20px;
  height: 20px;
}

.auto-badge {
  height: 20px;
  display: inline-flex;
  align-items: center;
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.02em;
}

.ic.lit.blue {
  color: #38bdf8;
  background: rgba(56, 189, 248, 0.14);
}

.ic.lit.green {
  color: #4ade80;
  background: rgba(74, 222, 128, 0.14);
}

.ic.lit.amber {
  color: #fbbf24;
  background: rgba(251, 191, 36, 0.14);
}

.ic.lit.red {
  color: #f87171;
  background: rgba(248, 113, 113, 0.16);
}

/* 驾驶位舞台：左侧转向柱拨杆 + 正前方方向盘 + 雾灯键 */
.driving-stage {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 14px;
  padding: 16px 8px;
}

@media (max-width: 900px) {
  .driving-stage {
    grid-template-columns: 1fr;
    justify-items: center;
  }
}

.left-stalk-assembly {
  display: flex;
  align-items: center;
}

.column-shroud {
  width: 26px;
  height: 76px;
  border-radius: 12px 4px 4px 12px;
  background: linear-gradient(90deg, #1e2634, #334155);
  border: 1px solid rgba(148, 163, 184, 0.24);
  flex-shrink: 0;
}

.stalk-lever-body {
  position: relative;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: 0 14px 14px 0;
  background: linear-gradient(180deg, #3b485e, #1d2533);
  border: 1px solid rgba(148, 163, 184, 0.3);
  transition: transform 0.14s ease;
}

.stalk-lever-body.pose-right {
  transform: translateY(-9px) rotate(-6deg);
}

.stalk-lever-body.pose-left {
  transform: translateY(9px) rotate(6deg);
}

.stalk-lever-body.pose-push {
  transform: translateX(7px);
}

.stalk-lever-body.pose-pull {
  transform: translateX(-5px);
}

.stalk-zone {
  border: 0;
  border-radius: 6px;
  background: rgba(15, 23, 42, 0.45);
  color: #e2e8f0;
  font-size: 0.66rem;
  font-weight: 700;
  padding: 3px 6px;
  cursor: pointer;
}

.outer-collar-knob {
  display: flex;
  align-items: center;
  gap: 6px;
  padding-left: 4px;
  border-left: 1px solid rgba(148, 163, 184, 0.25);
}

.collar-rotor {
  position: relative;
  width: 28px;
  height: 28px;
  border-radius: 999px;
  background: radial-gradient(circle at 35% 30%, #475569, #18202c);
  border: 1px solid #64748b;
  transition: transform 0.14s ease;
}

.collar-rotor.collar-off {
  transform: rotate(0deg);
}

.collar-rotor.collar-auto {
  transform: rotate(75deg);
}

.collar-rotor.collar-position {
  transform: rotate(150deg);
}

.collar-rotor.collar-low {
  transform: rotate(225deg);
}

.collar-rotor.collar-high {
  transform: rotate(300deg);
}

.collar-mark {
  position: absolute;
  top: 2px;
  left: 50%;
  width: 3px;
  height: 7px;
  margin-left: -1.5px;
  border-radius: 999px;
  background: #38bdf8;
}

.collar-ticks {
  display: grid;
  grid-template-columns: repeat(2, auto);
  gap: 3px;
}

.collar-ticks button {
  border: 0;
  border-radius: 4px;
  background: rgba(15, 23, 42, 0.5);
  color: #cbd5e1;
  font-size: 0.62rem;
  font-weight: 700;
  padding: 2px 5px;
  cursor: pointer;
}

.collar-ticks button.active {
  background: #0284c7;
  color: #ffffff;
}

/* 正前方方向盘 */
.steering-wheel-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
}

.wheel-rim {
  position: relative;
  width: 204px;
  height: 204px;
  border-radius: 999px;
  padding: 16px;
  background:
    radial-gradient(circle at 35% 20%, rgba(255, 255, 255, 0.14), transparent 50%),
    linear-gradient(165deg, #2c3748 0%, #11161f 100%);
  border: 3px solid #415068;
  box-shadow:
    0 12px 26px rgba(0, 0, 0, 0.65),
    inset 0 2px 6px rgba(255, 255, 255, 0.1);
}

.wheel-inner-ring {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 999px;
  background: #0d121a;
  display: flex;
  align-items: center;
  justify-content: center;
}

.wheel-spoke-left,
.wheel-spoke-right {
  position: absolute;
  top: 50%;
  width: 44%;
  height: 20px;
  margin-top: -10px;
  background: linear-gradient(180deg, #283345, #18202c);
  pointer-events: none;
}

.wheel-spoke-left {
  left: 0;
  border-radius: 6px 0 0 6px;
}

.wheel-spoke-right {
  right: 0;
  border-radius: 0 6px 6px 0;
}

.wheel-spoke-bottom {
  position: absolute;
  bottom: 0;
  left: 50%;
  width: 24px;
  height: 44%;
  margin-left: -12px;
  border-radius: 0 0 8px 8px;
  background: linear-gradient(180deg, #202938, #141a24);
  pointer-events: none;
}

.airbag-boss {
  position: relative;
  z-index: 2;
  width: 96px;
  height: 82px;
  border-radius: 26px;
  background: linear-gradient(180deg, #253042, #151c28);
  border: 1px solid rgba(148, 163, 184, 0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
}

.hazard-switch {
  width: 46px;
  height: 40px;
  border-radius: 9px;
  border: 1px solid rgba(248, 113, 113, 0.7);
  background: linear-gradient(180deg, #991b1b, #5c1111);
  box-shadow: 0 3px 0 #3b0909;
  color: #fee2e2;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.hazard-switch.latched {
  transform: translateY(2px);
  box-shadow: 0 1px 0 #3b0909;
  background: linear-gradient(180deg, #dc2626, #991b1b);
  color: #ffffff;
}

.tri {
  font-size: 0.95rem;
  line-height: 1;
}

/* 右侧雾灯按键 */
.right-fog-wrap {
  display: flex;
  justify-content: flex-end;
}

@media (max-width: 900px) {
  .right-fog-wrap {
    justify-content: center;
  }
}

.fog-key {
  width: 56px;
  height: 58px;
  border-radius: 12px;
  border: 1px solid rgba(148, 163, 184, 0.28);
  background: linear-gradient(180deg, #273244, #151c27);
  box-shadow: 0 3px 0 #0b0f17;
  color: #e2e8f0;
  font-size: 0.72rem;
  font-weight: 700;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  cursor: pointer;
}

.fog-key.engaged {
  transform: translateY(2px);
  box-shadow: 0 1px 0 #0b0f17;
  border-color: #fbbf24;
  background: linear-gradient(180deg, #78350f, #451a03);
  color: #fef3c7;
}

.fog-led {
  width: 10px;
  height: 5px;
  border-radius: 2px;
  background: #475569;
}

.fog-key.engaged .fog-led {
  background: #fbbf24;
  box-shadow: 0 0 8px rgba(251, 191, 36, 0.85);
}

.log-box {
  display: flex;
  flex-direction: column;
  gap: 5px;
  max-height: 120px;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: rgba(148, 163, 184, 0.36) transparent;
}

.log-box::-webkit-scrollbar {
  width: 6px;
}

.log-box::-webkit-scrollbar-track {
  background: transparent;
}

.log-box::-webkit-scrollbar-thumb {
  background: rgba(148, 163, 184, 0.36);
  border-radius: 999px;
}

.log-box::-webkit-scrollbar-thumb:hover {
  background: rgba(148, 163, 184, 0.56);
}

.log-entry {
  font-size: 0.76rem;
  padding: 5px 10px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.04);
}
</style>
