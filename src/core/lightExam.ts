export type MainLightMode = 'off' | 'auto' | 'position' | 'low' | 'high'

export type SimPhase = 'idle' | 'intro' | 'running' | 'finishing' | 'failed' | 'passed'

export interface LightSimulatorState {
  phase: SimPhase
  running: boolean
  failed: boolean
  failReason: string
  cueCount: number
  targetCueCount: number
  promptIndex: number
  promptText: string
  responseWindowSec: number
  cueStartedAt: number
  cueSpokenAt: number
  mainLight: MainLightMode
  hazardOn: boolean
  fogOn: boolean
  turnLeftOn: boolean
  turnRightOn: boolean
  highBeamFlashCount: number
  lastActionLabel: string
  score: number
  completedCount: number
  logs: string[]
}

export interface LightBroadcastCue {
  id: string
  text: string
  check: (state: LightSimulatorState, prev: LightSimulatorState) => { ok: boolean; reason: string }
}

export const EXAM_VOICE_SCRIPTS = {
  intro: '下面将进行模拟夜间行驶场景灯光使用的考试，请按语音指令在5秒内做出相应的灯光操作。',
  failPrefix: '考试不合格',
  failDefault: '考试不合格，灯光操作错误或超时，本次模拟考试结束。',
  finishCue: '模拟夜间考试完成，请关闭所有灯光。',
  passed: '灯光操作正确，模拟夜间行驶灯光考试结束。',
  notClosedFail: '考试不合格，未在规定时间内关闭所有灯光。',
}

export const INITIAL_SIM_STATE: LightSimulatorState = {
  phase: 'idle',
  running: false,
  failed: false,
  failReason: '',
  cueCount: 0,
  targetCueCount: 5,
  promptIndex: 0,
  promptText: '驾驶舱待机中。点击“开始模拟”，系统将播报考前引导语并随机下发灯光指令。',
  responseWindowSec: 5,
  cueStartedAt: 0,
  cueSpokenAt: 0,
  mainLight: 'off',
  hazardOn: false,
  fogOn: false,
  turnLeftOn: false,
  turnRightOn: false,
  highBeamFlashCount: 0,
  lastActionLabel: '未开始',
  score: 100,
  completedCount: 0,
  logs: [],
}

const isLowBeamEffective = (st: LightSimulatorState): boolean => st.mainLight === 'low' || st.mainLight === 'auto'

export const LIGHT_BROADCAST_CUES: LightBroadcastCue[] = [
  {
    id: 'start_night_low',
    text: '夜间在照明良好、视线清晰的道路上行驶。',
    check: (st) =>
      isLowBeamEffective(st) && !st.hazardOn && !st.fogOn
        ? { ok: true, reason: '夜间良好照明应开启近光灯' }
        : { ok: false, reason: '夜间良好照明应开启近光灯' },
  },
  {
    id: 'poor_lighting_high',
    text: '夜间在没有路灯、照明不良条件下行驶。',
    check: (st) =>
      st.mainLight === 'high' && !st.hazardOn && !st.fogOn
        ? { ok: true, reason: '照明不良路段应开启远光灯' }
        : { ok: false, reason: '照明不良且无干扰时应切换为远光灯' },
  },
  {
    id: 'meet_oncoming',
    text: '夜间与机动车会车。',
    check: (st) =>
      isLowBeamEffective(st) && !st.hazardOn
        ? { ok: true, reason: '会车须切换为近光灯' }
        : { ok: false, reason: '会车须切换为近光灯' },
  },
  {
    id: 'narrow_road_non_motor',
    text: '夜间在窄路与非机动车会车。',
    check: (st) =>
      isLowBeamEffective(st) && !st.hazardOn
        ? { ok: true, reason: '窄路与非机动车会车应使用近光灯' }
        : { ok: false, reason: '窄路与非机动车会车应使用近光灯' },
  },
  {
    id: 'follow_same_dir',
    text: '夜间同方向近距离跟车行驶。',
    check: (st) =>
      isLowBeamEffective(st) && !st.hazardOn
        ? { ok: true, reason: '同方向近距离跟车应使用近光灯' }
        : { ok: false, reason: '同方向近距离跟车应使用近光灯' },
  },
  {
    id: 'flash_crosswalk',
    text: '夜间通过急弯、坡路、拱桥、人行横道或者没有交通信号灯控制的路口。',
    check: (st) =>
      st.highBeamFlashCount >= 2 && isLowBeamEffective(st)
        ? { ok: true, reason: '须交替使用远近光灯至少2次并保持近光灯' }
        : { ok: false, reason: '须交替使用远近光灯至少2次并保持近光灯' },
  },
  {
    id: 'fog_driving',
    text: '雾天行驶。',
    check: (st) =>
      st.fogOn && st.hazardOn && isLowBeamEffective(st)
        ? { ok: true, reason: '雾天行驶须开启雾灯与危险报警闪光灯' }
        : { ok: false, reason: '雾天行驶须开启雾灯与危险报警闪光灯' },
  },
  {
    id: 'fault_stop',
    text: '夜间在道路上发生故障或者交通事故，妨碍交通又难以移动。',
    check: (st) =>
      st.mainLight === 'position' && st.hazardOn
        ? { ok: true, reason: '故障难以移动须开启示廓灯与危险报警闪光灯' }
        : { ok: false, reason: '故障难以移动须开启示廓灯与危险报警闪光灯' },
  },
]

export const formatFailBroadcast = (reason: string): string => {
  const clean = reason
    .replace(/^考试不合格[，：:\s]*/u, '')
    .replace(/[。！.!?]+$/u, '')
    .trim()
  return clean ? `${EXAM_VOICE_SCRIPTS.failPrefix}，${clean}。` : EXAM_VOICE_SCRIPTS.failDefault
}

export const isAllLightsOff = (st: LightSimulatorState): boolean =>
  st.mainLight === 'off' && !st.hazardOn && !st.fogOn && !st.turnLeftOn && !st.turnRightOn

export const pickRandomCueIndex = (currentIdx: number, total: number): number => {
  if (total <= 1) return 0
  let next = Math.floor(Math.random() * total)
  if (next === currentIdx) next = (currentIdx + 1) % total
  return next
}

export const speakBroadcast = (text: string, onDone?: () => void): void => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (onDone) globalThis.setTimeout(onDone, Math.max(1800, text.length * 190))
    return
  }
  try {
    window.speechSynthesis.cancel()
    const utter = new SpeechSynthesisUtterance(text)
    utter.lang = 'zh-CN'
    utter.rate = 0.96
    let finished = false
    const minDurationMs = Math.max(2200, text.length * 210)
    const maxDurationMs = Math.max(8500, text.length * 360)
    const startedAt = Date.now()

    const done = () => {
      if (finished) return
      const elapsed = Date.now() - startedAt
      if (elapsed < minDurationMs) {
        globalThis.setTimeout(done, minDurationMs - elapsed)
        return
      }
      finished = true
      onDone?.()
    }

    utter.onend = done
    utter.onerror = done
    window.speechSynthesis.speak(utter)
    globalThis.setTimeout(done, maxDurationMs)
  } catch {
    onDone?.()
  }
}
