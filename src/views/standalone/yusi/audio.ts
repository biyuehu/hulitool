// 雨丝 Wet Denier Lab — Web Audio API 程序化流体声音合成器 (Procedural Audio Synthesizer)

const IS_IOS_OR_IPHONE =
  /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
function createWebAudioContext(_p_177?: unknown) {
  const v_1105 = new ArrayBuffer(4044)
  const v_1106 = new DataView(v_1105)
  const v_1107 = (p_408: number, p_409: string) => {
    for (let v_1108 = 0; v_1108 < p_409.length; v_1108++) {
      v_1106.setUint8(p_408 + v_1108, p_409.charCodeAt(v_1108))
    }
  }
  v_1107(0, 'RIFF')
  v_1106.setUint32(4, 4036, true)
  v_1107(8, 'WAVE')
  v_1107(12, 'fmt ')
  v_1106.setUint32(16, 16, true)
  v_1106.setUint16(20, 1, true)
  v_1106.setUint16(22, 1, true)
  v_1106.setUint32(24, 8000, true)
  v_1106.setUint32(28, 8000, true)
  v_1106.setUint16(32, 1, true)
  v_1106.setUint16(34, 8, true)
  v_1107(36, 'data')
  v_1106.setUint32(40, 4000, true)
  new Uint8Array(v_1105, 44).fill(128)
  return URL.createObjectURL(
    new Blob([v_1105], {
      type: 'audio/wav',
    }),
  )
}
const randomRangeFloat = (p_410: number, p_411: number) => p_410 + Math.random() * (p_411 - p_410)

export interface BedVoiceConfig {
  street: GainNode
  pool: GainNode
  bath: GainNode
  [key: string]: GainNode
}

export interface BurstOptions {
  buf?: AudioBuffer | null
  type?: BiquadFilterType
  freq?: number
  q?: number
  gain?: number
  attack?: number
  decay?: number
  lp?: number
}

class SoundSynthesizer {
  ctx: AudioContext | null = null
  enabled = true
  lastSplash = -1
  lastEnergy = 0
  lastDrip = -1
  silentEl: HTMLAudioElement | null = null
  scene = 'studio'
  raining = false
  beds: BedVoiceConfig | null = null
  bedSwell: Record<string, GainNode> | null = null
  dripTimer: ReturnType<typeof setTimeout> | number = 0
  seed = 12345
  master!: GainNode
  noise!: AudioBuffer
  dust!: AudioBuffer
  verb: ConvolverNode | null = null
  verbIn: GainNode | null = null
  rainGain!: GainNode

  constructor() {
    this.ctx = null
    this.enabled = true
    this.lastSplash = -1
    this.lastEnergy = 0
    this.lastDrip = -1
    this.silentEl = null
    this.scene = 'studio'
    this.raining = false
    this.beds = null
    this.dripTimer = 0
    this.seed = 12345
  }
  get running() {
    return !!this.ctx && this.ctx.state === 'running'
  }
  _session(p_412: boolean) {
    const nav = navigator as unknown as { audioSession?: { type: string } }
    try {
      if (nav.audioSession) {
        nav.audioSession.type = p_412 ? 'playback' : 'auto'
      }
    } catch {}
    if (IS_IOS_OR_IPHONE && !nav.audioSession) {
      try {
        if (p_412) {
          if (!this.silentEl) {
            this.silentEl = new Audio(createWebAudioContext())
            this.silentEl.loop = true
            this.silentEl.setAttribute('playsinline', '')
          }
          if (this.silentEl.paused) {
            this.silentEl.play().catch(() => {})
          }
        } else if (this.silentEl) {
          this.silentEl.pause()
        }
      } catch {}
    }
  }
  unlock() {
    if (this.enabled) {
      this._session(true)
    }
    if (!this.ctx) {
      this._create()
    }
    if (this.ctx && this.ctx.state !== 'running') {
      this.ctx.resume().catch(() => {})
      try {
        const v_1109 = this.ctx.createBufferSource()
        v_1109.buffer = this.ctx.createBuffer(1, 1, this.ctx.sampleRate)
        v_1109.connect(this.ctx.destination)
        v_1109.start(0)
      } catch {}
    }
  }
  _create(p_413?: AudioContext) {
    const win = window as unknown as {
      AudioContext?: typeof AudioContext
      webkitAudioContext?: typeof AudioContext
    }
    const v_1110 = win.AudioContext || win.webkitAudioContext
    if (p_413) {
      this.ctx = p_413
    } else if (v_1110) {
      this.ctx = new v_1110()
    } else {
      return
    }
    const v_1111 = this.ctx
    const v_1112 = v_1111.sampleRate
    this.master = v_1111.createGain()
    this.master.gain.value = this.enabled ? 0.9 : 0
    const v_1113 = v_1111.createDynamicsCompressor()
    v_1113.threshold.value = -14
    v_1113.ratio.value = 4
    v_1113.attack.value = 0.002
    v_1113.release.value = 0.12
    this.master.connect(v_1113).connect(v_1111.destination)
    const v_1114 = Math.floor(v_1112 * 2)
    this.noise = v_1111.createBuffer(1, v_1114, v_1112)
    const v_1115 = this.noise.getChannelData(0)
    for (let v_1125 = 0; v_1125 < v_1114; v_1125++) {
      v_1115[v_1125] = Math.random() * 2 - 1
    }
    this.dust = v_1111.createBuffer(1, v_1114, v_1112)
    const v_1116 = this.dust.getChannelData(0)
    for (let v_1126 = 0; v_1126 < v_1114; v_1126++) {
      if (Math.random() < 1100 / v_1112) {
        const v_1127 = (Math.random() < 0.5 ? -1 : 1) * Math.random() ** 1.8
        const v_1128 = 0.55 + Math.random() * 0.3
        for (let v_1129 = 0, v_1130 = v_1127; v_1129 < 40 && v_1126 + v_1129 < v_1114; v_1129++, v_1130 *= -v_1128) {
          v_1116[v_1126 + v_1129] += v_1130
        }
      }
    }
    this.verb = null
    try {
      const v_1131 = Math.floor(v_1112 * 0.9)
      const v_1132 = v_1111.createBuffer(2, v_1131, v_1112)
      for (let v_1133 = 0; v_1133 < 2; v_1133++) {
        const v_1134 = v_1132.getChannelData(v_1133)
        let v_1135 = 0
        for (let v_1136 = 0; v_1136 < v_1131; v_1136++) {
          const v_1137 = v_1136 / v_1112
          const v_1138 = 0.25 + Math.min(1, v_1137 / 0.6) * 0.7
          v_1135 += (Math.random() * 2 - 1 - v_1135) * (1 - v_1138)
          v_1134[v_1136] = v_1137 < 0.007 ? 0 : v_1135 * Math.exp(-v_1137 / 0.22) * 0.9
        }
      }
      this.verb = v_1111.createConvolver()
      this.verb.normalize = true
      this.verb.buffer = v_1132
      this.verbIn = v_1111.createGain()
      this.verbIn.gain.value = 0.2
      this.verbIn.connect(this.verb).connect(this.master)
    } catch {
      this.verb = null
    }
    this.rainGain = v_1111.createGain()
    this.rainGain.gain.value = 0
    const v_1117 = v_1111.createBufferSource()
    v_1117.buffer = this.noise
    v_1117.loop = true
    const v_1118 = v_1111.createBiquadFilter()
    v_1118.type = 'highpass'
    v_1118.frequency.value = 1800
    const v_1119 = v_1111.createBiquadFilter()
    v_1119.type = 'lowpass'
    v_1119.frequency.value = 7000
    const v_1120 = v_1111.createGain()
    v_1120.gain.value = 0.55
    v_1117.connect(v_1118).connect(v_1119).connect(v_1120).connect(this.rainGain)
    const v_1121 = v_1111.createBufferSource()
    v_1121.buffer = this.dust
    v_1121.loop = true
    v_1121.playbackRate.value = 0.85
    const v_1122 = v_1111.createBiquadFilter()
    v_1122.type = 'bandpass'
    v_1122.frequency.value = 3200
    v_1122.Q.value = 0.5
    v_1121.connect(v_1122).connect(this.rainGain)
    this.rainGain.connect(this.master)
    if (this.verbIn) {
      this.rainGain.connect(this.verbIn)
    }
    v_1117.start()
    v_1121.start()
    const v_1123 = (p_414: AudioBuffer, p_415: BiquadFilterType, p_416: number, p_417: number, p_418 = 1) => {
      const v_1139 = v_1111.createBufferSource()
      v_1139.buffer = p_414
      v_1139.loop = true
      v_1139.playbackRate.value = p_418
      const v_1140 = v_1111.createBiquadFilter()
      v_1140.type = p_415
      v_1140.frequency.value = p_416
      v_1140.Q.value = p_417
      const v_1141 = v_1111.createGain()
      v_1141.gain.value = 0
      v_1139.connect(v_1140).connect(v_1141).connect(this.master)
      v_1139.start()
      return v_1141
    }
    const v_1124 = (p_419: GainNode, p_420: number, p_421: number) => {
      const v_1142 = v_1111.createOscillator()
      const v_1143 = v_1111.createGain()
      v_1142.frequency.value = p_420
      v_1143.gain.value = p_421
      v_1142.connect(v_1143).connect(p_419.gain)
      v_1142.start()
    }
    this.beds = {
      street: v_1123(this.noise, 'lowpass', 170, 0.4, 0.5),
      pool: v_1123(this.noise, 'bandpass', 620, 0.8, 0.7),
      bath: v_1123(this.noise, 'bandpass', 240, 0.5, 0.6),
    }
    this.bedSwell = {
      street: v_1111.createGain(),
      pool: v_1111.createGain(),
    }
    for (const v_1144 of ['street', 'pool']) {
      this.beds[v_1144].disconnect()
      this.beds[v_1144].connect(this.bedSwell[v_1144]).connect(this.master)
      this.bedSwell[v_1144].gain.value = 0.6
    }
    v_1124(this.bedSwell.street, 0.07, 0.3)
    v_1124(this.bedSwell.pool, 0.23, 0.4)
    this.setScene(this.scene)
  }
  setScene(p_422: string) {
    this.scene = p_422
    clearTimeout(this.dripTimer)
    if (!this.ctx) {
      return
    }
    const v_1145 = this.ctx.currentTime
    const v_1146: Record<string, number> = {
      street: 0.05,
      pool: 0.035,
      bath: 0.012,
    }
    if (this.beds) {
      for (const v_1147 of Object.keys(this.beds)) {
        this.beds[v_1147].gain.setTargetAtTime(v_1147 === p_422 ? v_1146[v_1147] : 0, v_1145, 0.6)
      }
    }
    if (this.verbIn) {
      this.verbIn.gain.setTargetAtTime(p_422 === 'bath' ? 0.5 : p_422 === 'street' ? 0.12 : 0.2, v_1145, 0.3)
    }
    this.setRain(this.raining)
    if (p_422 === 'bath') {
      this._tapDrip()
    }
  }
  _rand() {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) | 0
    return (this.seed >>> 8) / 16777216
  }
  _tapDrip() {
    this.dripTimer = setTimeout(
      () => {
        if (this.scene === 'bath') {
          if (this.running && this.enabled && !document.hidden && this.ctx) {
            const v_1148 = this.ctx.currentTime + 0.01
            const v_1149 = this._voice(-0.35, 1.6)
            const v_1150 = 700 + this._rand() * 500
            this._bloop(v_1149, v_1148, v_1150, 0.045, 0.07)
            if (this._rand() < 0.5) {
              this._bloop(v_1149, v_1148 + 0.09 + this._rand() * 0.05, v_1150 * 1.3, 0.02, 0.05)
            }
          }
          this._tapDrip()
        }
      },
      2600 + this._rand() * 4200,
    )
  }
  setEnabled(p_423: boolean) {
    this.enabled = p_423
    this._session(p_423)
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(p_423 ? 0.9 : 0, this.ctx.currentTime, 0.05)
    }
  }
  setRain(p_424: boolean) {
    this.raining = p_424
    if (this.ctx) {
      this.rainGain.gain.setTargetAtTime(p_424 ? (this.scene === 'bath' ? 0.11 : 0.075) : 0, this.ctx.currentTime, 0.4)
    }
  }
  _voice(p_425: number, p_426 = 1) {
    const v_1151 = this.ctx as AudioContext
    const v_1152 = v_1151.createGain()
    let v_1153: AudioNode = v_1152
    if (v_1151.createStereoPanner) {
      const v_1154 = v_1151.createStereoPanner()
      v_1154.pan.value = Math.max(-0.8, Math.min(0.8, p_425))
      v_1152.connect(v_1154)
      v_1153 = v_1154
    }
    v_1153.connect(this.master)
    if (this.verbIn && p_426 > 0) {
      if (p_426 === 1) {
        v_1153.connect(this.verbIn)
      } else {
        const v_1155 = v_1151.createGain()
        v_1155.gain.value = p_426
        v_1153.connect(v_1155).connect(this.verbIn)
      }
    }
    return v_1152
  }
  _env(p_427: GainNode, p_428: number, p_429: number, p_430: number, p_431: number) {
    p_427.gain.setValueAtTime(0.0001, p_428)
    p_427.gain.exponentialRampToValueAtTime(p_429, p_428 + p_430)
    p_427.gain.exponentialRampToValueAtTime(0.0001, p_428 + p_430 + p_431)
  }
  _burst(
    p_432: GainNode,
    p_433: number,
    {
      buf = null,
      type = 'bandpass',
      freq = 0,
      q = 0.7,
      gain = 0,
      attack = 0.002,
      decay = 0,
      lp = 0,
    }: BurstOptions = {},
  ) {
    const p_434 = buf
    const p_438 = type
    const p_435 = freq
    const p_439 = q
    const p_436 = gain
    const p_440 = attack
    const p_437 = decay
    const p_441 = lp
    const v_1156 = this.ctx as AudioContext
    const v_1157 = v_1156.createBufferSource()
    v_1157.buffer = p_434 || this.noise
    const v_1158 = v_1156.createBiquadFilter()
    v_1158.type = p_438
    v_1158.frequency.value = p_435
    v_1158.Q.value = p_439
    const v_1159 = v_1156.createGain()
    this._env(v_1159, p_433, p_436, p_440, p_437)
    let v_1160: AudioNode = v_1157.connect(v_1158)
    if (p_441) {
      const v_1161 = v_1156.createBiquadFilter()
      v_1161.type = 'lowpass'
      v_1161.frequency.value = p_441
      v_1160 = v_1160.connect(v_1161)
    }
    v_1160.connect(v_1159).connect(p_432)
    v_1157.start(p_433, Math.random() * 1.5, p_440 + p_437 + 0.05)
  }
  _bloop(p_442: GainNode, p_443: number, p_444: number, p_445: number, p_446: number) {
    const v_1162 = this.ctx as AudioContext
    const v_1163 = v_1162.createOscillator()
    const v_1164 = v_1162.createGain()
    v_1163.type = 'sine'
    v_1163.frequency.setValueAtTime(p_444, p_443)
    v_1163.frequency.exponentialRampToValueAtTime(p_444 * randomRangeFloat(1.45, 1.9), p_443 + p_446)
    this._env(v_1164, p_443, p_445, 0.003, p_446)
    v_1163.connect(v_1164).connect(p_442)
    v_1163.start(p_443)
    v_1163.stop(p_443 + p_446 + 0.03)
  }
  _thump(p_447: GainNode, p_448: number, p_449: number) {
    const v_1165 = this.ctx as AudioContext
    const v_1166 = v_1165.createOscillator()
    const v_1167 = v_1165.createGain()
    v_1166.type = 'sine'
    v_1166.frequency.setValueAtTime(randomRangeFloat(150, 190), p_448)
    v_1166.frequency.exponentialRampToValueAtTime(62, p_448 + 0.09)
    this._env(v_1167, p_448, p_449, 0.004, 0.1)
    v_1166.connect(v_1167).connect(p_447)
    v_1166.start(p_448)
    v_1166.stop(p_448 + 0.14)
  }
  splash(p_450: number, p_451 = 0) {
    if (!this.ctx || !this.enabled) {
      return
    }
    const v_1168 = this.ctx.currentTime
    const v_1169 = p_450 > 0.15 && p_450 > this.lastEnergy * 3
    if (v_1168 - this.lastSplash < 0.05 && !v_1169) {
      return
    }
    const v_1170 = v_1169 || v_1168 - this.lastSplash > 0.35
    this.lastSplash = v_1168
    this.lastEnergy = p_450
    const v_1171 = Math.min(1, p_450) * (v_1170 ? 1 : 0.7)
    const v_1172 = v_1168 + 0.004
    const v_1173 = this._voice(p_451 + randomRangeFloat(-0.08, 0.08))
    this._burst(v_1173, v_1172, {
      freq: randomRangeFloat(650, 1050),
      q: 0.8,
      gain: 0.16 + v_1171 * 0.38,
      attack: 0.0015,
      decay: 0.05 + v_1171 * 0.1,
      lp: 4200,
    })
    this._burst(v_1173, v_1172 + 0.002, {
      type: 'highpass',
      freq: 2600,
      q: 0.5,
      gain: 0.05 + v_1171 * 0.12,
      attack: 0.001,
      decay: 0.03 + v_1171 * 0.04,
    })
    if (v_1171 > 0.18) {
      this._thump(v_1173, v_1172, 0.08 + v_1171 * 0.22)
    }
    this._burst(v_1173, v_1172 + 0.006, {
      buf: this.dust,
      type: 'highpass',
      freq: randomRangeFloat(1900, 2600),
      q: 0.6,
      gain: 0.12 + v_1171 * 0.5,
      attack: 0.008,
      decay: 0.12 + v_1171 * 0.32,
    })
    const v_1174 = Math.min(6, 1 + Math.floor(v_1171 * 5 + Math.random()))
    for (let v_1175 = 0; v_1175 < v_1174; v_1175++) {
      const v_1176 = randomRangeFloat(480, 1500) * (1.15 - v_1171 * 0.35 * Math.random())
      this._bloop(
        v_1173,
        v_1172 + 0.012 + Math.random() ** 1.6 * (0.06 + v_1171 * 0.16),
        v_1176,
        randomRangeFloat(0.025, 0.05) + v_1171 * 0.035,
        randomRangeFloat(0.035, 0.09),
      )
    }
    if (v_1171 > 0.12) {
      this._burst(v_1173, v_1172 + 0.03, {
        freq: randomRangeFloat(5500, 7500),
        q: 0.6,
        gain: 0.02 + v_1171 * 0.05,
        attack: 0.05,
        decay: 0.35 + v_1171 * 0.5,
      })
    }
  }
  drip(p_452 = 0.5, p_453 = 0) {
    if (!this.ctx || !this.enabled) {
      return
    }
    const v_1177 = this.ctx.currentTime
    if (v_1177 - this.lastDrip < 0.06) {
      return
    }
    this.lastDrip = v_1177
    const v_1178 = v_1177 + 0.003
    const v_1179 = this._voice(p_453, 1.4)
    this._burst(v_1179, v_1178, {
      type: 'highpass',
      freq: 2400,
      q: 0.7,
      gain: 0.025 + p_452 * 0.04,
      attack: 0.001,
      decay: 0.025,
    })
    this._bloop(
      v_1179,
      v_1178 + 0.004,
      randomRangeFloat(900, 1900) - p_452 * 300,
      0.035 + p_452 * 0.05,
      randomRangeFloat(0.05, 0.1),
    )
    if (Math.random() < 0.35) {
      this._bloop(
        v_1179,
        v_1178 + randomRangeFloat(0.02, 0.07),
        randomRangeFloat(1400, 2600),
        0.015 + p_452 * 0.02,
        0.04,
      )
    }
  }
}

export { createWebAudioContext, IS_IOS_OR_IPHONE, randomRangeFloat, SoundSynthesizer }
