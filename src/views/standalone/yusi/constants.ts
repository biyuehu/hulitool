export interface OutfitConfig {
  length: string
  cuff: string
  garter?: boolean
  material: string
  denier: number
  color: string
  pattern: string
  motif: string
  wetColor?: string | null
  secret?: string
  opacity?: number
  [key: string]: string | number | boolean | null | undefined
}

export interface PresetOutfit {
  name: string
  both?: Partial<OutfitConfig>
  legs?: Partial<OutfitConfig>[]
}

const BONE_JOINTS_CONFIG = {
  hip: [0, 0.9, 0.03],
  knee: [0, 0.49, 0.015],
  kneeY: [0.415, 0.565],
  ankle: [0, 0.13, -0.015],
  ankleY: [0.085, 0.175],
  heel: [-0.012, 0.05, -0.05],
  heelR: 0.055,
  toe: [0, 0.02, 0.07],
  toeR: 0.045,
  toeZ: [0.12, 0.155],
  toeY: [0.05, 0.07],
}

// 雨丝 Wet Denier Lab — 常量与预设配置 (Constants & Presets)
import * as THREE from 'three'

export interface SockLengthItem {
  label: string
  cuffY: number
  band: number
  tights?: boolean
}

const SOCK_LENGTHS_CONFIG: Record<string, SockLengthItem> = {
  ankle: {
    label: '短袜',
    cuffY: 0.132,
    band: 0.022,
  },
  crew: {
    label: '中筒袜',
    cuffY: 0.285,
    band: 0.034,
  },
  knee: {
    label: '及膝袜',
    cuffY: 0.425,
    band: 0.04,
  },
  over: {
    label: '过膝袜',
    cuffY: 0.545,
    band: 0.05,
  },
  thigh: {
    label: '大腿袜',
    cuffY: 0.7,
    band: 0.05,
  },
  tights: {
    label: '连裤袜',
    cuffY: 0.7,
    band: 0.05,
    tights: true,
  },
}
const SOCK_LENGTHS_LIST = ['ankle', 'crew', 'knee', 'over', 'thigh', 'tights']
export interface SockCuffItem {
  label: string
  id: number
  bow?: boolean
}

const SOCK_CUFFS_CONFIG: Record<string, SockCuffItem> = {
  plain: {
    label: '纯色宽边',
    id: 0,
  },
  lace: {
    label: '蕾丝花边',
    id: 1,
  },
  stripes: {
    label: '双条纹',
    id: 2,
  },
  rib: {
    label: '罗纹口',
    id: 3,
  },
  bow: {
    label: '蝴蝶结',
    id: 0,
    bow: true,
  },
}
const SOCK_CUFFS_LIST = ['lace', 'plain', 'stripes', 'rib', 'bow']
export interface WaterInteractionConfig {
  soak: number
  wick: number
  take: number
  bead: number
  slip: number
  shed?: number
}

export interface SockMaterialItem {
  label: string
  hint: string
  gloss: number
  sheen: number
  sheenPow: number
  wetClear: number
  wetDark: number
  shine: number
  pearl: number
  knit: number
  knitScale: number
  rib: number
  minDenier: number
  print: number
  water: WaterInteractionConfig
}

const SOCK_MATERIALS_CONFIG: Record<string, SockMaterialItem> = {
  sheer: {
    label: '薄丝',
    hint: '遇水变透',
    gloss: 1,
    sheen: 1,
    sheenPow: 2,
    wetClear: 0.66,
    wetDark: 0.45,
    shine: 0,
    pearl: 0,
    knit: 0.55,
    knitScale: 1,
    rib: 0,
    minDenier: 0,
    print: 0,
    water: {
      soak: 1,
      wick: 1,
      take: 1,
      bead: 1,
      slip: 1,
    },
  },
  matte: {
    label: '哑光丝',
    hint: '柔雾质感',
    gloss: 0.25,
    sheen: 0.8,
    sheenPow: 2,
    wetClear: 0.66,
    wetDark: 0.45,
    shine: 0,
    pearl: 0,
    knit: 0.55,
    knitScale: 1,
    rib: 0,
    minDenier: 0,
    print: 0,
    water: {
      soak: 1,
      wick: 1,
      take: 1,
      bead: 1,
      slip: 1,
    },
  },
  gloss: {
    label: '油亮',
    hint: '水珠更圆更滑',
    gloss: 2.2,
    sheen: 1.5,
    sheenPow: 2.4,
    wetClear: 0.6,
    wetDark: 0.38,
    shine: 0.2,
    pearl: 0,
    knit: 0.35,
    knitScale: 1,
    rib: 0,
    minDenier: 0,
    print: 0,
    water: {
      soak: 0.6,
      wick: 0.8,
      take: 0.8,
      bead: 1.5,
      slip: 1.35,
      shed: 0.06,
    },
  },
  pearl: {
    label: '珠光',
    hint: '沾水更闪',
    gloss: 1.4,
    sheen: 1.3,
    sheenPow: 2,
    wetClear: 0.62,
    wetDark: 0.4,
    shine: 0.06,
    pearl: 1,
    knit: 0.45,
    knitScale: 1,
    rib: 0,
    minDenier: 0,
    print: 0,
    water: {
      soak: 0.9,
      wick: 1,
      take: 1,
      bead: 1.1,
      slip: 1,
    },
  },
  velvet: {
    label: '天鹅绒',
    hint: '遇水变深',
    gloss: 0.1,
    sheen: 2.3,
    sheenPow: 1.3,
    wetClear: 0.1,
    wetDark: 0.6,
    shine: 0,
    pearl: 0,
    knit: 0.18,
    knitScale: 1,
    rib: 0,
    minDenier: 230,
    print: 1,
    water: {
      soak: 1.7,
      wick: 1.5,
      take: 1.2,
      bead: 0.55,
      slip: 0.8,
    },
  },
  cotton: {
    label: '棉袜',
    hint: '吸水很快',
    gloss: 0,
    sheen: 0.5,
    sheenPow: 2,
    wetClear: 0.2,
    wetDark: 0.5,
    shine: 0,
    pearl: 0,
    knit: 1,
    knitScale: 0.42,
    rib: 1,
    minDenier: 330,
    print: 1,
    water: {
      soak: 3.2,
      wick: 2.6,
      take: 1.5,
      bead: 0.16,
      slip: 0.6,
    },
  },
  latex: {
    label: '漆皮',
    hint: '完全不吸水',
    gloss: 0.7,
    sheen: 0.5,
    sheenPow: 3,
    wetClear: 0,
    wetDark: 0,
    shine: 1,
    pearl: 0,
    knit: 0,
    knitScale: 1,
    rib: 0,
    minDenier: 900,
    print: 1,
    water: {
      soak: 0,
      wick: 0,
      take: 0,
      bead: 2.6,
      slip: 2.2,
      shed: 0.55,
    },
  },
}
const SOCK_MATERIALS_LIST = ['sheer', 'matte', 'gloss', 'pearl', 'velvet', 'cotton', 'latex']
const SOCK_DENIERS_LIST = [15, 40, 70, 120]
export interface SockPatternItem {
  label: string
  id: number
}

const SOCK_PATTERNS_CONFIG: Record<string, SockPatternItem> = {
  none: {
    label: '素面',
    id: 0,
  },
  dots: {
    label: '波点',
    id: 1,
  },
  argyle: {
    label: '菱格',
    id: 2,
  },
  net: {
    label: '网袜',
    id: 3,
  },
  hoops: {
    label: '横条纹',
    id: 4,
  },
  pins: {
    label: '竖条纹',
    id: 5,
  },
  seam: {
    label: '后中缝',
    id: 6,
  },
  hearts: {
    label: '爱心',
    id: 7,
  },
  stars: {
    label: '星星',
    id: 8,
  },
  lace: {
    label: '全蕾丝',
    id: 9,
  },
  fade: {
    label: '渐变',
    id: 10,
  },
  paws: {
    label: '猫爪',
    id: 11,
  },
}
const SOCK_PATTERNS_LIST = [
  'none',
  'dots',
  'argyle',
  'net',
  'hoops',
  'pins',
  'seam',
  'hearts',
  'stars',
  'paws',
  'lace',
  'fade',
]

const SOCK_MOTIFS_CONFIG: Record<string, SockPatternItem> = {
  none: {
    label: '无',
    id: 0,
  },
  hearts: {
    label: '爱心',
    id: 1,
  },
  stars: {
    label: '星星',
    id: 2,
  },
  paws: {
    label: '猫爪',
    id: 3,
  },
  words: {
    label: '雨丝',
    id: 4,
  },
}
const SOCK_MOTIFS_LIST = ['none', 'hearts', 'stars', 'paws', 'words']
export interface SockColorItem {
  label?: string
  dye: string
  shade: number[]
  through: number
  sheen: string
  sheenAmt: number
  outline: string
  stripe: number
}

const SOCK_COLORS_CONFIG: Record<string, SockColorItem> = {
  ink: {
    label: '墨黑',
    dye: '#141318',
    shade: [0.62, 0.6, 0.72],
    through: 0.1,
    sheen: '#b8b2cf',
    sheenAmt: 0.26,
    outline: '#141218',
    stripe: 1,
  },
  smoke: {
    label: '烟灰',
    dye: '#6c7381',
    shade: [0.6, 0.65, 0.78],
    through: 0.14,
    sheen: '#e9eff9',
    sheenAmt: 0.36,
    outline: '#353a44',
    stripe: 0.9,
  },
  ivory: {
    label: '雪白',
    dye: '#f4f1f3',
    shade: [0.84, 0.8, 0.92],
    through: 0,
    sheen: '#ffffff',
    sheenAmt: 0.22,
    outline: '#9b90a3',
    stripe: 0.4,
  },
  nude: {
    label: '肤色',
    dye: '#dba585',
    shade: [0.82, 0.62, 0.5],
    through: 0.42,
    sheen: '#fff3e9',
    sheenAmt: 0.34,
    outline: '#8a5a44',
    stripe: 0.8,
  },
  coffee: {
    label: '咖啡',
    dye: '#5a3a2c',
    shade: [0.7, 0.58, 0.56],
    through: 0.3,
    sheen: '#e8cdbb',
    sheenAmt: 0.3,
    outline: '#2e1c15',
    stripe: 0.95,
  },
  wine: {
    label: '酒红',
    dye: '#6e1b2e',
    shade: [0.66, 0.52, 0.66],
    through: 0.26,
    sheen: '#f0b9c4',
    sheenAmt: 0.3,
    outline: '#360c16',
    stripe: 0.95,
  },
  sakura: {
    label: '樱粉',
    dye: '#f3b3c6',
    shade: [0.86, 0.7, 0.8],
    through: 0.3,
    sheen: '#fff0f4',
    sheenAmt: 0.3,
    outline: '#a8627a',
    stripe: 0.6,
  },
  taro: {
    label: '香芋紫',
    dye: '#b49ad6',
    shade: [0.76, 0.7, 0.9],
    through: 0.24,
    sheen: '#f3ecff',
    sheenAmt: 0.32,
    outline: '#62508a',
    stripe: 0.7,
  },
  mist: {
    label: '雾蓝',
    dye: '#8fb4de',
    shade: [0.7, 0.76, 0.92],
    through: 0.2,
    sheen: '#eef6ff',
    sheenAmt: 0.32,
    outline: '#44628c',
    stripe: 0.7,
  },
  navy: {
    label: '藏青',
    dye: '#1f2a4d',
    shade: [0.6, 0.62, 0.8],
    through: 0.14,
    sheen: '#b9c4ea',
    sheenAmt: 0.28,
    outline: '#10162b',
    stripe: 1,
  },
  forest: {
    label: '墨绿',
    dye: '#254a3c',
    shade: [0.6, 0.7, 0.7],
    through: 0.18,
    sheen: '#c2e3d4',
    sheenAmt: 0.28,
    outline: '#11261e',
    stripe: 0.95,
  },
  cherry: {
    label: '正红',
    dye: '#c22a3a',
    shade: [0.72, 0.52, 0.6],
    through: 0.3,
    sheen: '#ffd0d4',
    sheenAmt: 0.3,
    outline: '#5e0f18',
    stripe: 0.85,
  },
}
const SOCK_COLORS_LIST = [
  'ink',
  'smoke',
  'ivory',
  'nude',
  'coffee',
  'wine',
  'cherry',
  'sakura',
  'taro',
  'mist',
  'navy',
  'forest',
]

const hexToRgb01 = (p_118: string): [number, number, number] => {
  const v_315 = Number.parseInt(p_118.slice(1), 16)
  return [(v_315 >> 16) / 255, ((v_315 >> 8) & 255) / 255, (v_315 & 255) / 255]
}
const rgb01ToHex = (p_119: number[]) =>
  `#${p_119
    .map((p_120: number) =>
      Math.round(Math.min(1, Math.max(0, p_120)) * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`
const lerpRgbColors = (p_121: number[], p_122: number[], p_123: number) =>
  p_121.map((p_124: number, p_125: number) => p_124 + (p_122[p_125] - p_124) * p_123)
function createCustomColorConfig(p_126: string): SockColorItem {
  const v_316 = hexToRgb01(p_126)
  const v_317 = Math.max(...v_316)
  const v_318 = Math.min(...v_316)
  const v_319 = v_316[0] * 0.2126 + v_316[1] * 0.7152 + v_316[2] * 0.0722
  const v_320 = v_317 > 0.001 ? (v_317 - v_318) / v_317 : 0
  const v_321 = v_316.map((p_127: number) => (v_317 > 0.001 ? p_127 / v_317 : 1))
  const v_322 = lerpRgbColors(
    lerpRgbColors([0.62, 0.6, 0.72], [0.84, 0.8, 0.92], v_319),
    v_321.map((p_128: number) => 0.5 + p_128 * 0.38),
    v_320 * 0.55,
  )
  return {
    dye: p_126,
    shade: v_322,
    through: 0.08 + v_320 * 0.34 * (1 - v_319 * 0.45),
    sheen: rgb01ToHex(lerpRgbColors(v_316, [1, 1, 1], 0.78)),
    sheenAmt: 0.24 + (1 - Math.abs(v_319 * 2 - 1)) * 0.1,
    outline: rgb01ToHex(
      lerpRgbColors(
        v_316.map((p_129: number) => p_129 * 0.45),
        [0.08, 0.07, 0.09],
        v_319 < 0.15 ? 0.6 : 0,
      ),
    ),
    stripe: 1 - v_319 * 0.6,
  }
}
const resolveSockColorConfig = (p_130: string): SockColorItem =>
  SOCK_COLORS_CONFIG[p_130] || createCustomColorConfig(p_130)
function validateOutfitConfig(p_131: string) {
  const v_323 = hexToRgb01(resolveSockColorConfig(p_131).dye)
  if (v_323[0] * 0.2126 + v_323[1] * 0.7152 + v_323[2] * 0.0722 > 0.72) {
    return '#f29bb4'
  }
  return '#f6f3f4'
}
const DEFAULT_OUTFIT_CONFIG = {
  length: 'thigh',
  cuff: 'lace',
  garter: false,
  material: 'sheer',
  denier: 40,
  pattern: 'none',
  color: 'ink',
  motif: 'none',
  secret: 'none',
  wetColor: null,
}
const createOutfitConfig = (p_132: Partial<OutfitConfig>): OutfitConfig => ({
  ...DEFAULT_OUTFIT_CONFIG,
  ...p_132,
})
const OUTFIT_PRESETS_LIST = [
  {
    name: '经典黑丝',
    both: {
      length: 'thigh',
      cuff: 'lace',
      material: 'sheer',
      denier: 40,
      color: 'ink',
    },
  },
  {
    name: '油亮肉丝',
    both: {
      length: 'tights',
      material: 'gloss',
      denier: 15,
      color: 'nude',
    },
  },
  {
    name: '纯白过膝',
    both: {
      length: 'over',
      cuff: 'plain',
      material: 'velvet',
      denier: 70,
      color: 'ivory',
    },
  },
  {
    name: '蓝白条纹',
    both: {
      length: 'over',
      cuff: 'plain',
      material: 'cotton',
      pattern: 'hoops',
      color: 'mist',
    },
  },
  {
    name: '学院及膝',
    both: {
      length: 'knee',
      cuff: 'stripes',
      material: 'cotton',
      color: 'navy',
    },
  },
  {
    name: '吊带网袜',
    both: {
      length: 'thigh',
      cuff: 'lace',
      garter: true,
      material: 'sheer',
      denier: 40,
      pattern: 'net',
      color: 'ink',
    },
  },
  {
    name: '樱粉爱心',
    both: {
      length: 'thigh',
      cuff: 'bow',
      material: 'sheer',
      denier: 15,
      pattern: 'hearts',
      color: 'sakura',
    },
  },
  {
    name: '复古后缝',
    both: {
      length: 'thigh',
      cuff: 'plain',
      garter: true,
      material: 'sheer',
      denier: 15,
      pattern: 'seam',
      color: 'coffee',
    },
  },
  {
    name: '黑白不对称',
    legs: [
      {
        length: 'thigh',
        cuff: 'lace',
        material: 'sheer',
        denier: 40,
        color: 'ink',
      },
      {
        length: 'thigh',
        cuff: 'lace',
        material: 'sheer',
        denier: 40,
        color: 'ivory',
      },
    ],
  },
  {
    name: '漆皮长筒',
    both: {
      length: 'thigh',
      cuff: 'plain',
      material: 'latex',
      color: 'wine',
    },
  },
  {
    name: '遇水显形',
    both: {
      length: 'thigh',
      cuff: 'plain',
      material: 'velvet',
      denier: 70,
      color: 'ivory',
      secret: 'hearts',
    },
  },
  {
    name: '遇水变色',
    both: {
      length: 'over',
      cuff: 'rib',
      material: 'cotton',
      color: 'ivory',
      wetColor: 'sakura',
    },
  },
]

function applyOutfitSettingsToMaterial(p_133: () => number = Math.random) {
  const v_324 = <T>(p_134: T[]): T => p_134[Math.floor(p_133() * p_134.length)]
  const v_325 = v_324(['sheer', 'sheer', 'sheer', 'matte', 'gloss', 'pearl', 'velvet', 'cotton', 'latex'])
  const v_326 = SOCK_MATERIALS_CONFIG[v_325].minDenier > 0
  const v_327 = v_324(
    v_326 && v_325 === 'cotton'
      ? ['ankle', 'crew', 'knee', 'over', 'thigh']
      : ['knee', 'over', 'thigh', 'thigh', 'tights'],
  )
  const v_328 = v_324(
    v_326
      ? ['none', 'none', 'hoops', 'dots', 'hearts', 'stars', 'paws']
      : ['none', 'none', 'none', 'dots', 'argyle', 'net', 'pins', 'seam', 'hearts', 'stars', 'lace', 'fade'],
  )
  const v_329 =
    v_327 === 'tights'
      ? 'plain'
      : v_324(v_325 === 'cotton' ? ['plain', 'stripes', 'rib', 'rib'] : ['lace', 'lace', 'plain', 'bow'])
  return createOutfitConfig({
    length: v_327,
    cuff: v_329,
    material: v_325,
    pattern: v_328,
    color: v_324(SOCK_COLORS_LIST),
    denier: v_324(SOCK_DENIERS_LIST),
    garter: v_327 === 'thigh' && !v_326 && p_133() < 0.25,
    secret: p_133() < 0.15 ? v_324(['hearts', 'stars', 'paws', 'words']) : 'none',
    wetColor: p_133() < 0.1 ? v_324(['sakura', 'mist', 'taro']) : null,
  })
}
function generateOutfitThumbnailCanvas(p_135: Partial<OutfitConfig>) {
  const v_330 = createOutfitConfig(p_135)
  const v_331 = SOCK_LENGTHS_CONFIG[v_330.length] || SOCK_LENGTHS_CONFIG.thigh
  const v_332 = SOCK_CUFFS_CONFIG[v_330.cuff] || SOCK_CUFFS_CONFIG.plain
  const v_333 = SOCK_MATERIALS_CONFIG[v_330.material] || SOCK_MATERIALS_CONFIG.sheer
  const v_334 = SOCK_PATTERNS_CONFIG[v_330.pattern] || SOCK_PATTERNS_CONFIG.none
  const v_335 = resolveSockColorConfig(v_330.color)
  const v_336 = !!v_331.tights
  const v_337 = SOCK_MOTIFS_CONFIG[v_330.secret || 'none'] || SOCK_MOTIFS_CONFIG.none
  const v_338 = hexToRgb01(v_335.dye).reduce(
    (p_136: number, p_137: number, p_138: number) => p_136 + p_137 * [0.2126, 0.7152, 0.0722][p_138],
    0,
  )
  return {
    spec: v_330,
    dye: v_335.dye,
    dye2: validateOutfitConfig(v_330.color),
    sheen: v_335.sheen,
    shade: v_335.shade,
    through: v_335.through,
    sheenAmt: v_335.sheenAmt * v_333.sheen,
    stripe: v_335.stripe,
    outline: v_335.outline,
    denier: Math.max(v_330.denier, v_333.minDenier),
    pattern: v_334.id,
    gloss: v_333.gloss,
    cuffY: v_331.cuffY,
    hasCuff: v_336 ? 0 : 1,
    cuff: v_332.id,
    band: v_331.band,
    bow: !!v_332.bow && !v_336,
    garter: v_330.garter && v_330.length === 'thigh' ? 1 : 0,
    mat: [v_333.wetClear, v_333.wetDark, v_333.shine, v_333.pearl],
    mat2: [v_333.knit, v_333.rib, v_333.sheenPow, v_333.knitScale],
    print: v_333.print,
    secret: v_337.id,
    secretColor: v_338 > 0.55 ? '#e8456e' : '#ffd7e2',
    wetDye: v_330.wetColor ? resolveSockColorConfig(v_330.wetColor).dye : null,
    skinVisible: !v_336,
    fade0: v_336 ? 0.7 : 0.79,
    fade1: v_336 ? 0.812 : 0.868,
    water: v_333.water,
  }
}

export interface NoiseMeshData {
  pos: number[]
  idx: number[]
  seams: [number, number, number][]
}

function createPatternTexture(
  p_139: NoiseMeshData,
  p_140: number,
  p_141: number,
  p_142: (u: number, v: number) => number[],
  p_143 = false,
) {
  const v_339 = p_139.pos.length / 3
  for (let v_341 = 0; v_341 <= p_141; v_341++) {
    for (let v_342 = 0; v_342 <= p_140; v_342++) {
      p_139.pos.push(...p_142(v_342 / p_140, v_341 / p_141))
    }
  }
  const v_340 = p_140 + 1
  for (let v_343 = 0; v_343 < p_141; v_343++) {
    for (let v_344 = 0; v_344 < p_140; v_344++) {
      const v_345 = v_339 + v_343 * v_340 + v_344
      const v_346 = v_345 + 1
      const v_347 = v_345 + v_340
      const v_348 = v_347 + 1
      p_139.idx.push(v_345, v_346, v_348, v_345, v_348, v_347)
    }
  }
  if (p_143) {
    p_139.seams.push([v_339, v_340, p_141])
  }
}
function createDefaultNoiseTexture() {
  const v_349: NoiseMeshData = {
    pos: [],
    idx: [],
    seams: [],
  }
  const v_350 = 0.021
  const v_351 = 0.017
  const v_352 = 0.0042
  for (const v_355 of [1, -1]) {
    const v_356 = (p_144: number) => [
      v_355 * v_350 * Math.sin(Math.PI * p_144),
      v_351 * 0.5 * Math.sin(Math.PI * 2 * p_144) * (0.75 + Math.sin(Math.PI * p_144) * 0.25),
    ]

    const v_357 = v_355 * v_350 * 0.56
    const v_358 = 0
    createPatternTexture(v_349, 28, 6, (p_145: number, p_146: number) => {
      const v_359 = v_356(p_145)
      const v_360 = 1 - p_146
      const v_361 = v_357 + (v_359[0] - v_357) * v_360
      const v_362 = v_358 + (v_359[1] - v_358) * v_360
      const v_363 = 0.35 + Math.min(1, Math.abs(v_361) / (v_350 * 0.5)) * 0.65
      const v_364 =
        0.0008 + v_352 * v_363 * Math.sqrt(1 - v_360 * v_360) * (1 - Math.exp(-((v_362 / (v_351 * 0.12)) ** 2)) * 0.22)
      return [v_361, v_362, v_364]
    })
  }
  for (const v_365 of [1, -1]) {
    createPatternTexture(v_349, 4, 6, (p_147: number, p_148: number) => {
      const v_366 = v_365 * 0.34
      const v_367 = p_148 > 0.86 ? ((p_148 - 0.86) / 0.14) * 0.0045 * (1 - Math.abs(p_147 * 2 - 1)) : 0
      const v_368 = -(p_148 * 0.026) + v_367
      const v_369 = v_365 * 0.0022 + v_366 * p_148 * 0.026 + (p_147 - 0.5) * 0.0075 * (0.8 + p_148 * 0.3)
      const v_370 = 0.0012 + Math.sin(Math.PI * p_147) * 0.0016 * (1 - p_148 * 0.4) + Math.sin(p_148 * 5) * 0.0012
      return [v_369, v_368, v_370]
    })
  }
  createPatternTexture(
    v_349,
    12,
    6,
    (p_149: number, p_150: number) => {
      const v_371 = p_149 * Math.PI * 2
      const v_372 = p_150 * Math.PI * 0.5
      return [
        Math.cos(v_371) * 0.0042 * Math.cos(v_372),
        Math.sin(v_371) * 0.0052 * Math.cos(v_372),
        0.0012 + Math.sin(v_372) * 0.0046,
      ]
    },
    true,
  )
  const v_353 = new THREE.BufferGeometry()
  v_353.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v_349.pos), 3))
  v_353.setIndex(v_349.idx)
  v_353.computeVertexNormals()
  const v_354 = v_353.attributes.normal.array
  for (const [v_373, v_374, v_375] of v_349.seams) {
    for (let v_376 = 0; v_376 <= v_375; v_376++) {
      const v_377 = (v_373 + v_376 * v_374) * 3
      const v_378 = (v_373 + v_376 * v_374 + v_374 - 1) * 3
      for (let v_379 = 0; v_379 < 3; v_379++) {
        const v_380 = (v_354[v_377 + v_379] + v_354[v_378 + v_379]) / 2
        v_354[v_377 + v_379] = v_354[v_378 + v_379] = v_380
      }
    }
  }
  return v_353
}
export interface CollisionGeometryData {
  pos: Float32Array | number[]
  nrm: Float32Array | number[]
}

function bakePatternToCanvas(p_151: CollisionGeometryData, p_152: number, p_153: Float64Array = new Float64Array(16)) {
  const v_381 = p_151.pos
  const v_382 = p_151.nrm
  const v_383 = v_381.length / 3
  const v_384 = p_152 - 0.016
  let v_385 = Number.POSITIVE_INFINITY
  let v_386 = Number.NEGATIVE_INFINITY
  let v_387 = Number.POSITIVE_INFINITY
  let v_388 = Number.NEGATIVE_INFINITY
  for (let v_399 = 0; v_399 < v_383; v_399++) {
    if (Math.abs(v_381[v_399 * 3 + 1] - v_384) < 0.006) {
      v_385 = Math.min(v_385, v_381[v_399 * 3])
      v_386 = Math.max(v_386, v_381[v_399 * 3])
      v_387 = Math.min(v_387, v_381[v_399 * 3 + 2])
      v_388 = Math.max(v_388, v_381[v_399 * 3 + 2])
    }
  }
  const v_389 = (v_385 + v_386) / 2
  const v_390 = (v_387 + v_388) / 2
  const v_391 = 0.87
  let v_392 = -1
  let v_393 = Number.POSITIVE_INFINITY
  for (let v_400 = 0; v_400 < v_383; v_400++) {
    const v_401 = Math.abs(v_381[v_400 * 3 + 1] - v_384)
    if (v_401 > 0.006) {
      continue
    }
    const v_402 = Math.abs(Math.atan2(v_381[v_400 * 3] - v_389, v_381[v_400 * 3 + 2] - v_390) - v_391) + v_401 * 20
    if (v_402 < v_393) {
      v_393 = v_402
      v_392 = v_400
    }
  }
  const v_394 = [v_381[v_392 * 3], v_384, v_381[v_392 * 3 + 2]]
  const v_395 = [v_382[v_392 * 3], v_382[v_392 * 3 + 1], v_382[v_392 * 3 + 2]]
  let v_396 = [v_395[2], 0, -v_395[0]]
  const v_397 = Math.hypot(v_396[0], v_396[2]) || 1
  v_396 = [v_396[0] / v_397, 0, v_396[2] / v_397]
  const v_398 = [
    v_395[1] * v_396[2] - v_395[2] * v_396[1],
    v_395[2] * v_396[0] - v_395[0] * v_396[2],
    v_395[0] * v_396[1] - v_395[1] * v_396[0],
  ]

  p_153.set([
    v_396[0],
    v_396[1],
    v_396[2],
    0,
    v_398[0],
    v_398[1],
    v_398[2],
    0,
    v_395[0],
    v_395[1],
    v_395[2],
    0,
    v_394[0] + v_395[0] * 0.0004,
    v_394[1] + v_395[1] * 0.0004,
    v_394[2] + v_395[2] * 0.0004,
    1,
  ])
  return p_153
}
const SCENE_NAMES_LIST = ['studio', 'bath', 'street', 'pool']
export interface ScenePresetItem {
  label: string
  id: number
  rainLabel: string
  rainOn?: boolean
  dark?: boolean
  light: {
    key: string
    rim: string
    fillTop: number[]
    fillBottom: number[]
    rim2: string
    rim2Dir: number[]
    envLo: number[]
    envHi: number[]
    envA: number[]
    envADir: number[]
    envB: number[]
    envBDir: number[]
    caustic: number
  }
  floor: {
    shadow: string
    mark: string
    markAmt: number
    mirror: number
    mirrorFall?: number
    puddleLight?: number
  }
  water: {
    envLo: number[]
    envHi: number[]
    rain: number[]
  }
  fade: string
}

const SCENE_PRESETS_CONFIG: Record<string, ScenePresetItem> = {
  studio: {
    label: '影棚',
    id: 0,
    rainLabel: '细雨',
    light: {
      key: '#fffaf4',
      rim: '#d8e4ff',
      fillTop: [1, 0.99, 1],
      fillBottom: [0.8, 0.76, 0.86],
      rim2: '#000000',
      rim2Dir: [0, 0, 1],
      envLo: [0.55, 0.53, 0.62],
      envHi: [1.5, 1.48, 1.55],
      envA: [0, 0, 0],
      envADir: [0, 1, 0],
      envB: [0, 0, 0],
      envBDir: [0, 1, 0],
      caustic: 0,
    },
    floor: {
      shadow: '#b7a6c4',
      mark: '#b7a6c4',
      markAmt: 0.5,
      mirror: 0,
    },
    water: {
      envLo: [0.2, 0.19, 0.25],
      envHi: [1.45, 1.43, 1.5],
      rain: [0.42, 0.5, 0.66, 0.42],
    },
    fade: '#efe9f1',
  },
  bath: {
    label: '浴室',
    id: 1,
    rainLabel: '花洒',
    light: {
      key: '#fff3e2',
      rim: '#e6f2ff',
      fillTop: [1, 0.985, 0.96],
      fillBottom: [0.84, 0.82, 0.86],
      rim2: '#000000',
      rim2Dir: [0, 0, 1],
      envLo: [0.62, 0.66, 0.7],
      envHi: [1.45, 1.42, 1.36],
      envA: [0, 0, 0],
      envADir: [0, 1, 0],
      envB: [0, 0, 0],
      envBDir: [0, 1, 0],
      caustic: 0,
    },
    floor: {
      shadow: '#8f97a8',
      mark: '#9aa3b2',
      markAmt: 0.42,
      mirror: 0.62,
      mirrorFall: 1,
      puddleLight: 0.6,
    },
    water: {
      envLo: [0.3, 0.32, 0.36],
      envHi: [1.45, 1.42, 1.36],
      rain: [0.52, 0.6, 0.7, 0.36],
    },
    fade: '#eef1f2',
  },
  street: {
    label: '夜雨街头',
    id: 2,
    rainLabel: '夜雨',
    rainOn: true,
    dark: true,
    light: {
      key: '#f1f0ff',
      rim: '#ff5aa8',
      fillTop: [0.94, 0.92, 1],
      fillBottom: [0.8, 0.74, 0.93],
      rim2: '#3fd6ff',
      rim2Dir: [0.72, 0.18, -0.67],
      envLo: [0.16, 0.14, 0.26],
      envHi: [0.62, 0.6, 0.86],
      envA: [2.6, 0.55, 1.35],
      envADir: [-0.8, 0.22, -0.55],
      envB: [0.35, 1.9, 2.5],
      envBDir: [0.78, 0.2, -0.59],
      caustic: 0,
    },
    floor: {
      shadow: '#04040a',
      mark: '#8c8fa6',
      markAmt: 0.3,
      mirror: 0.85,
      mirrorFall: 1.3,
      puddleLight: 0.22,
    },
    water: {
      envLo: [0.1, 0.09, 0.18],
      envHi: [0.85, 0.8, 1.15],
      rain: [0.78, 0.84, 1, 0.55],
    },
    fade: '#141224',
  },
  pool: {
    label: '泳池边',
    id: 3,
    rainLabel: '太阳雨',
    light: {
      key: '#fffdf6',
      rim: '#dff6ff',
      fillTop: [1, 1, 1],
      fillBottom: [0.8, 0.9, 0.93],
      rim2: '#000000',
      rim2Dir: [0, 0, 1],
      envLo: [0.5, 0.7, 0.78],
      envHi: [1.35, 1.55, 1.75],
      envA: [0, 0, 0],
      envADir: [0, 1, 0],
      envB: [0, 0, 0],
      envBDir: [0, 1, 0],
      caustic: 0.16,
    },
    floor: {
      shadow: '#8f8a86',
      mark: '#a59c8e',
      markAmt: 0.45,
      mirror: 0.26,
      mirrorFall: 2.6,
      puddleLight: 0.8,
    },
    water: {
      envLo: [0.22, 0.36, 0.42],
      envHi: [1.35, 1.55, 1.75],
      rain: [0.4, 0.56, 0.7, 0.4],
    },
    fade: '#e6f3f6',
  },
}
const BACKDROP_COLORS_LIST = ['lilac', 'sakura', 'mint', 'cream', 'sky', 'dusk']
export interface BackdropColorItem {
  label: string
  top: string
  bottom: string
  glow: string
  floor: string
  shadow: string
  dark?: boolean
}

const BACKDROP_COLORS_CONFIG: Record<string, BackdropColorItem> = {
  lilac: {
    label: '浅紫',
    top: '#f6f2f6',
    bottom: '#e4dce8',
    glow: '#3a3438',
    floor: '#ece4ee',
    shadow: '#b7a6c4',
  },
  sakura: {
    label: '樱粉',
    top: '#fbf1f3',
    bottom: '#f3d6dd',
    glow: '#3a3032',
    floor: '#f6e2e7',
    shadow: '#cf9fb0',
  },
  mint: {
    label: '薄荷',
    top: '#f1f8f5',
    bottom: '#cfe7df',
    glow: '#303a36',
    floor: '#dcefe8',
    shadow: '#8fb7ab',
  },
  cream: {
    label: '奶油',
    top: '#fbf7ee',
    bottom: '#f0e3c8',
    glow: '#3a3628',
    floor: '#f5ecd8',
    shadow: '#c8ac80',
  },
  sky: {
    label: '天蓝',
    top: '#f0f6fc',
    bottom: '#cbdff3',
    glow: '#30363c',
    floor: '#dbe8f6',
    shadow: '#8fa9cc',
  },
  dusk: {
    label: '夜蓝',
    top: '#4a4868',
    bottom: '#2a2944',
    glow: '#201c2c',
    floor: '#35334f',
    shadow: '#16152a',
    dark: true,
  },
}
function resolveBackdropGlowColor(p_154: string) {
  const v_403 = String(p_154).replace('#', '')
  const v_404 = Number.parseInt(v_403.length === 3 ? v_403.replace(/./g, '$&$&') : v_403, 16)
  const v_405 = [(v_404 >> 16) & 255, (v_404 >> 8) & 255, v_404 & 255]
  const v_406 = (p_155: number, p_156: number) =>
    `#${v_405
      .map((p_157: number) =>
        Math.round(p_157 + (p_155 - p_157) * p_156)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')}`
  const v_407 = (v_405[0] * 0.2126 + v_405[1] * 0.7152 + v_405[2] * 0.0722) / 255
  return {
    label: '自选',
    top: v_406(255, 0.55),
    bottom: v_406(255, 0.12),
    glow: v_407 > 0.4 ? '#34323a' : '#1c1a24',
    floor: v_406(255, 0.3),
    shadow: v_406(0, 0.42),
    dark: v_407 < 0.3,
  }
}

export interface PoseLegItem {
  x?: number
  y?: number
  z?: number
  yaw?: number
  roll?: number
  pitch?: number
  knee?: number
  ankle?: number
  footPitch?: number
  toePitch?: number
  reach?: boolean
  [key: string]: number | boolean | undefined
}

export interface PosePresetItem {
  label: string
  solo?: boolean
  camDist?: number
  camY?: number
  camTargetY?: number
  pitch?: number
  yaw?: number
  legs: PoseLegItem[]
}

const POSE_PRESETS_CONFIG: Record<string, PosePresetItem> = {
  single: {
    label: '单腿',
    solo: true,
    legs: [
      {
        x: 0,
      },
      {
        x: 0.092,
        yaw: 6,
      },
    ],
  },
  together: {
    label: '并立',
    legs: [
      {
        x: 0.089,
        yaw: 7,
        roll: -1.2,
      },
      {
        x: 0.089,
        yaw: 4,
        roll: -1,
        pitch: -1.5,
        knee: 3,
      },
    ],
  },
  step: {
    label: '一前一后',
    legs: [
      {
        x: 0.084,
        z: 0.012,
        yaw: 15,
        roll: -4.2,
        pitch: -8,
        knee: 6,
      },
      {
        x: 0.092,
        z: -0.012,
        yaw: 8,
        roll: -0.5,
        pitch: 2.5,
      },
    ],
  },
  crossed: {
    label: '交叉',
    legs: [
      {
        x: 0.1,
        yaw: 12,
        roll: -16,
        pitch: -15,
        knee: 12,
      },
      {
        x: 0.1,
        yaw: 5,
        roll: -6,
        pitch: 3,
      },
    ],
  },
  tiptoe: {
    label: '踮脚',
    legs: [
      {
        x: 0.09,
        yaw: 7,
        roll: -1,
        heel: 38,
      },
      {
        x: 0.09,
        yaw: 5,
        roll: -1,
        pitch: -2,
        knee: 5,
        heel: 33,
      },
    ],
  },
  point: {
    label: '足尖点地',
    legs: [
      {
        x: 0.087,
        yaw: 13,
        roll: -4,
        pitch: -17,
        ankle: 34,
        toe: -24,
        reach: true,
      },
      {
        x: 0.092,
        yaw: 8,
      },
    ],
  },
  pigeon: {
    label: '内八',
    legs: [
      {
        x: 0.094,
        yaw: -20,
        roll: 4.5,
        pitch: -9,
        knee: 15,
      },
      {
        x: 0.095,
        yaw: -17,
        roll: 4.2,
        pitch: -7.5,
        knee: 12,
      },
    ],
  },
}
const POSE_NAMES_LIST = ['single', 'together', 'step', 'crossed', 'tiptoe', 'point', 'pigeon']
const DEFAULT_POSE_NAME = 'step'
const easeOutCubic = (p_280: number) => 1 - (1 - p_280) ** 3

const NAV_TABS_CONFIG = [
  ['pose', '姿势'],
  ['preset', '套装'],
  ['style', '款式'],
  ['color', '颜色'],
  ['material', '材质'],
  ['pattern', '花纹'],
  ['fun', '彩蛋'],
]

const WET_COLOR_TRANSITION_OPTIONS = [
  ['', '不变'],
  ['sakura', '变樱粉'],
  ['mist', '变雾蓝'],
  ['taro', '变香芋紫'],
  ['cherry', '变正红'],
]

const DEFAULT_CAMERA_VIEW = {
  yaw: 0.62,
  pitch: 0.1,
  dist: 1.95,
  target: [0, 0.44, 0],
}
const CAMERA_DEFAULT_Y = 0.32
const CAMERA_DEFAULT_Z = 0.16
const CAMERA_MIN_DISTANCE = 0.2
const CAMERA_MAX_DISTANCE = 3.2
const POSE_TRANSITION_DURATION = 0.55
const CAMERA_TARGET_WAYPOINTS = [
  [0, 0.8, 0.03],
  [0, 0.62, 0.03],
  [0, 0.49, 0.02],
  [0, 0.33, 0],
  [0, 0.17, -0.015],
  [0, 0.03, 0.03],
]

export {
  applyOutfitSettingsToMaterial,
  BACKDROP_COLORS_CONFIG,
  BACKDROP_COLORS_LIST,
  BONE_JOINTS_CONFIG,
  bakePatternToCanvas,
  CAMERA_DEFAULT_Y,
  CAMERA_DEFAULT_Z,
  CAMERA_MAX_DISTANCE,
  CAMERA_MIN_DISTANCE,
  CAMERA_TARGET_WAYPOINTS,
  createCustomColorConfig,
  createDefaultNoiseTexture,
  createOutfitConfig,
  createPatternTexture,
  DEFAULT_CAMERA_VIEW,
  DEFAULT_OUTFIT_CONFIG,
  DEFAULT_POSE_NAME,
  easeOutCubic,
  generateOutfitThumbnailCanvas,
  hexToRgb01,
  lerpRgbColors,
  NAV_TABS_CONFIG,
  OUTFIT_PRESETS_LIST,
  POSE_NAMES_LIST,
  POSE_PRESETS_CONFIG,
  POSE_TRANSITION_DURATION,
  resolveBackdropGlowColor,
  resolveSockColorConfig,
  rgb01ToHex,
  SCENE_NAMES_LIST,
  SCENE_PRESETS_CONFIG,
  SOCK_COLORS_CONFIG,
  SOCK_COLORS_LIST,
  SOCK_CUFFS_CONFIG,
  SOCK_CUFFS_LIST,
  SOCK_DENIERS_LIST,
  SOCK_LENGTHS_CONFIG,
  SOCK_LENGTHS_LIST,
  SOCK_MATERIALS_CONFIG,
  SOCK_MATERIALS_LIST,
  SOCK_MOTIFS_CONFIG,
  SOCK_MOTIFS_LIST,
  SOCK_PATTERNS_CONFIG,
  SOCK_PATTERNS_LIST,
  THREE,
  validateOutfitConfig,
  WET_COLOR_TRANSITION_OPTIONS,
}
