// 雨丝 Wet Denier Lab — 网格几何算法与模型反序列化器 (Mesh Geometry & Model Decoder)
import * as THREE from 'three'

function buildVertexWeldMap(p_12: Float32Array | number[]) {
  const v_3 = p_12.length / 3
  const v_4 = new Int32Array(v_3)
  const v_5 = new Map()
  for (let v_6 = 0; v_6 < v_3; v_6++) {
    const v_7 = `${Math.round(p_12[v_6 * 3] * 100000)},${Math.round(p_12[v_6 * 3 + 1] * 100000)},${Math.round(p_12[v_6 * 3 + 2] * 100000)}`
    let v_8 = v_5.get(v_7)
    if (v_8 === undefined) {
      v_8 = v_6
      v_5.set(v_7, v_6)
    }
    v_4[v_6] = v_8
  }
  return v_4
}
function computeSmoothNormals(
  p_13: Float32Array | number[],
  p_14: Uint32Array | number[],
  p_15: Int32Array | number[],
) {
  const v_9 = new Float64Array(p_13.length)
  const v_10 = new Float32Array(p_13.length)
  for (let v_11 = 0; v_11 < p_14.length; v_11 += 3) {
    const v_12 = p_14[v_11]
    const v_13 = p_14[v_11 + 1]
    const v_14 = p_14[v_11 + 2]
    const v_15 = p_13[v_12 * 3]
    const v_16 = p_13[v_12 * 3 + 1]
    const v_17 = p_13[v_12 * 3 + 2]
    const v_18 = p_13[v_13 * 3] - v_15
    const v_19 = p_13[v_13 * 3 + 1] - v_16
    const v_20 = p_13[v_13 * 3 + 2] - v_17
    const v_21 = p_13[v_14 * 3] - v_15
    const v_22 = p_13[v_14 * 3 + 1] - v_16
    const v_23 = p_13[v_14 * 3 + 2] - v_17
    const v_24 = v_19 * v_23 - v_20 * v_22
    const v_25 = v_20 * v_21 - v_18 * v_23
    const v_26 = v_18 * v_22 - v_19 * v_21
    for (const v_27 of [p_15[v_12], p_15[v_13], p_15[v_14]]) {
      v_9[v_27 * 3] += v_24
      v_9[v_27 * 3 + 1] += v_25
      v_9[v_27 * 3 + 2] += v_26
    }
  }
  for (let v_28 = 0; v_28 < v_10.length / 3; v_28++) {
    const v_29 = p_15[v_28] * 3
    const v_30 = v_9[v_29]
    const v_31 = v_9[v_29 + 1]
    const v_32 = v_9[v_29 + 2]
    const v_33 = Math.hypot(v_30, v_31, v_32) || 1
    v_10[v_28 * 3] = v_30 / v_33
    v_10[v_28 * 3 + 1] = v_31 / v_33
    v_10[v_28 * 3 + 2] = v_32 / v_33
  }
  return v_10
}
function subdivideMeshMidpoint(p_16: Float32Array, p_17: Float32Array | null, p_18: Uint32Array) {
  const v_34 = buildVertexWeldMap(p_16) as Int32Array
  const v_35 = computeSmoothNormals(p_16, p_18, v_34)
  const v_36 = p_16.length / 3
  const v_37 = new Map<number, number>()
  const v_38 = new Float32Array(p_16.length + p_18.length * 3)
  const v_39 = p_17 ? new Float32Array(p_17.length + p_18.length * 2) : null
  v_38.set(p_16)
  if (v_39 && p_17) {
    v_39.set(p_17)
  }
  let v_40 = v_36
  const v_41 = 0.75
  function fn_1(p_19: number, p_20: number) {
    const v_43 = p_19 < p_20 ? p_19 * 2097152 + p_20 : p_20 * 2097152 + p_19
    const v_44 = v_37.get(v_43)
    if (v_44 !== undefined) {
      return v_44
    }
    let v_45 = v_34[p_19]
    let v_46 = v_34[p_20]
    if (v_45 > v_46) {
      ;[v_45, v_46] = [v_46, v_45]
    }
    const v_47 = v_40++
    for (let v_54 = 0; v_54 < 3; v_54++) {
      const v_55 = p_16[v_45 * 3 + v_54]
      const v_56 = p_16[v_46 * 3 + v_54]
      v_38[v_47 * 3 + v_54] = (v_55 + v_56) / 2
    }
    const v_48 = v_38[v_47 * 3]
    const v_49 = v_38[v_47 * 3 + 1]
    const v_50 = v_38[v_47 * 3 + 2]
    let v_51 = 0
    let v_52 = 0
    let v_53 = 0
    for (const v_57 of [v_45, v_46]) {
      const v_58 = v_35[v_57 * 3]
      const v_59 = v_35[v_57 * 3 + 1]
      const v_60 = v_35[v_57 * 3 + 2]
      const v_61 =
        (v_48 - p_16[v_57 * 3]) * v_58 + (v_49 - p_16[v_57 * 3 + 1]) * v_59 + (v_50 - p_16[v_57 * 3 + 2]) * v_60
      v_51 += (v_48 - v_61 * v_58) / 2
      v_52 += (v_49 - v_61 * v_59) / 2
      v_53 += (v_50 - v_61 * v_60) / 2
    }
    v_38[v_47 * 3] = (1 - v_41) * v_48 + v_41 * v_51
    v_38[v_47 * 3 + 1] = (1 - v_41) * v_49 + v_41 * v_52
    v_38[v_47 * 3 + 2] = (1 - v_41) * v_50 + v_41 * v_53
    if (v_39 && p_17) {
      v_39[v_47 * 2] = (p_17[p_19 * 2] + p_17[p_20 * 2]) / 2
      v_39[v_47 * 2 + 1] = (p_17[p_19 * 2 + 1] + p_17[p_20 * 2 + 1]) / 2
    }
    v_37.set(v_43, v_47)
    return v_47
  }
  const v_42 = new Uint32Array(p_18.length * 4)
  for (let v_62 = 0, v_63 = 0; v_62 < p_18.length; v_62 += 3) {
    const v_64 = p_18[v_62]
    const v_65 = p_18[v_62 + 1]
    const v_66 = p_18[v_62 + 2]
    const v_67 = fn_1(v_64, v_65)
    const v_68 = fn_1(v_65, v_66)
    const v_69 = fn_1(v_66, v_64)
    v_42.set([v_64, v_67, v_69, v_65, v_68, v_67, v_66, v_69, v_68, v_67, v_68, v_69], v_63)
    v_63 += 12
  }
  return {
    pos: v_38.slice(0, v_40 * 3),
    uv: v_39 ? v_39.slice(0, v_40 * 2) : null,
    idx: v_42,
  }
}
const WELD_EPSILON = 0.00001
function decodeBase64Float32Array(p_21: string) {
  const v_70 = typeof atob === 'function' ? atob(p_21) : Buffer.from(p_21, 'base64').toString('binary')
  const v_71 = new Uint8Array(v_70.length)
  for (let v_72 = 0; v_72 < v_70.length; v_72++) {
    v_71[v_72] = v_70.charCodeAt(v_72)
  }
  return new Int16Array(v_71.buffer)
}
function buildCollisionMeshBVH(
  p_22: Float32Array,
  p_23: Float32Array | null,
  p_24: Uint32Array,
  p_25: Int32Array | number[] = buildVertexWeldMap(p_22),
) {
  const v_73 = computeSmoothNormals(p_22, p_24, p_25)
  const v_74 = new THREE.BufferGeometry()
  v_74.setAttribute('position', new THREE.BufferAttribute(p_22, 3))
  v_74.setAttribute('normal', new THREE.BufferAttribute(v_73, 3))
  if (p_23) {
    v_74.setAttribute('uv', new THREE.BufferAttribute(p_23, 2))
  }
  v_74.setIndex(new THREE.BufferAttribute(p_24, 1))
  v_74.computeBoundingSphere()
  v_74.computeBoundingBox()
  return v_74
}
function packCollisionTriangles(p_26: Float32Array, p_27: Int16Array | null) {
  const v_75 = p_26.length / 3
  const v_76 = new Float32Array(v_75 * 2)
  const v_77 = new Float32Array(p_26)
  if (!p_27) {
    return {
      pos: v_77,
      gapNail: v_76,
    }
  }
  const v_78 = Math.min(v_75, p_27.length / 4)
  for (let v_79 = 0; v_79 < v_78; v_79++) {
    v_77[v_79 * 3] += p_27[v_79 * 4] * WELD_EPSILON
    v_77[v_79 * 3 + 1] += p_27[v_79 * 4 + 1] * WELD_EPSILON
    v_77[v_79 * 3 + 2] += p_27[v_79 * 4 + 2] * WELD_EPSILON
    const v_80 = p_27[v_79 * 4 + 3]
    v_76[v_79 * 2] = (v_80 >> 4) * 2 * WELD_EPSILON
    v_76[v_79 * 2 + 1] = (v_80 & 15) / 15
  }
  return {
    pos: v_77,
    gapNail: v_76,
  }
}
function computeBoundingBoxFromPositions(p_28: Float32Array) {
  const v_81 = new Float64Array(100)
  const v_82 = new Float64Array(100)
  const v_83 = new Float64Array(100)
  for (let v_88 = 0; v_88 < p_28.length; v_88 += 3) {
    const v_89 = Math.min(99, Math.max(0, Math.floor(p_28[v_88 + 1] * 100)))
    v_81[v_89] += p_28[v_88]
    v_82[v_89] += p_28[v_88 + 2]
    v_83[v_89]++
  }
  const v_84 = new Float64Array(200)
  let v_85 = 0
  let v_86 = 0
  for (let v_90 = 0; v_90 < 100; v_90++) {
    if (v_83[v_90]) {
      v_85 = v_81[v_90] / v_83[v_90]
      v_86 = v_82[v_90] / v_83[v_90]
    }
    v_84[v_90 * 2] = v_85
    v_84[v_90 * 2 + 1] = v_86
  }
  const v_87 = new Float64Array(200)
  for (let v_91 = 0; v_91 < 100; v_91++) {
    let v_92 = 0
    let v_93 = 0
    let v_94 = 0
    for (let v_95 = -3; v_95 <= 3; v_95++) {
      const v_96 = Math.min(99, Math.max(0, v_91 + v_95))
      const v_97 = Math.exp(-(v_95 * v_95) / 6)
      v_92 += v_84[v_96 * 2] * v_97
      v_93 += v_84[v_96 * 2 + 1] * v_97
      v_94 += v_97
    }
    v_87[v_91 * 2] = v_92 / v_94
    v_87[v_91 * 2 + 1] = v_93 / v_94
  }
  return v_87
}
const LEG_BOUNDS_CONFIG = {
  y0: 0.46,
  y1: 0.82,
  amount: 0.095,
}
function transformGeometryVertices(p_29: Float32Array, p_30: Float64Array) {
  for (let v_98 = 0; v_98 < p_29.length; v_98 += 3) {
    const v_99 = p_29[v_98 + 1]
    if (v_99 <= LEG_BOUNDS_CONFIG.y0) {
      continue
    }
    const v_100 = Math.min(1, (v_99 - LEG_BOUNDS_CONFIG.y0) / (LEG_BOUNDS_CONFIG.y1 - LEG_BOUNDS_CONFIG.y0))
    const v_101 = v_100 * v_100 * (3 - v_100 * 2) * LEG_BOUNDS_CONFIG.amount
    const v_102 = Math.min(99, v_99 * 100) - 0.5
    const v_103 = Math.max(0, Math.min(98, Math.floor(v_102)))
    const v_104 = Math.max(0, Math.min(1, v_102 - v_103))
    const v_105 = p_30[v_103 * 2] * (1 - v_104) + p_30[v_103 * 2 + 2] * v_104
    const v_106 = p_30[v_103 * 2 + 1] * (1 - v_104) + p_30[v_103 * 2 + 3] * v_104
    const v_107 = p_29[v_98] - v_105
    const v_108 = p_29[v_98 + 2] - v_106
    const v_109 = Math.hypot(v_107, v_108) || 1
    const v_110 = v_107 / v_109
    const v_111 = v_108 / v_109
    const v_112 = Math.max(0, -v_111)
    const v_113 = Math.max(0, -v_110)
    const v_114 = Math.max(0, v_111)
    const v_115 = 1 + v_101 * (0.62 + v_112 * 0.55 * v_112 + v_113 * 0.35 - v_114 * 0.2)
    p_29[v_98] = v_105 + v_107 * v_115
    p_29[v_98 + 2] = v_106 + v_108 * v_115
  }
  return p_29
}
const LEG_COLLISION_CAPSULES_LEFT = [
  {
    c: [-0.003, 0.497, 0.08],
    r: [0.024, 0.027, 0.03],
    a: 0.0024,
    d: [0, 0, 1],
    flat: 1.6,
  },
  {
    c: [-0.003, 0.462, 0.07],
    r: [0.03, 0.008, 0.03],
    a: -0.0012,
    d: [0, 0, 1],
  },
  {
    c: [-0.002, 0.438, 0.066],
    r: [0.012, 0.016, 0.03],
    a: 0.001,
    d: [0, 0, 1],
  },
  {
    c: [-0.041, 0.498, 0.06],
    r: [0.012, 0.024, 0.02],
    a: -0.0016,
    d: [-0.64, 0, 0.77],
  },
  {
    c: [0.033, 0.498, 0.056],
    r: [0.012, 0.024, 0.02],
    a: -0.0014,
    d: [0.64, 0, 0.77],
  },
  {
    c: [0.001, 0.497, -0.047],
    r: [0.02, 0.034, 0.03],
    a: -0.0024,
    d: [0, 0, -1],
  },
  {
    c: [-0.04, 0.525, -0.018],
    r: [0.009, 0.05, 0.02],
    a: 0.0021,
    d: [-0.64, 0, -0.77],
  },
  {
    c: [0.034, 0.525, -0.022],
    r: [0.009, 0.05, 0.02],
    a: 0.0019,
    d: [0.64, 0, -0.77],
  },
  {
    c: [-0.029, 0.086, 0.008],
    r: [0.015, 0.017, 0.016],
    a: 0.0026,
    d: [-1, 0, 0],
  },
  {
    c: [0.045, 0.073, -0.002],
    r: [0.013, 0.015, 0.014],
    a: 0.0012,
    d: [1, 0, 0],
  },
  {
    c: [0.01, 0.115, -0.042],
    r: [0.0075, 0.065, 0.03],
    a: 0.0022,
    d: [0, 0, -1],
  },
  {
    c: [0.032, 0.085, -0.028],
    r: [0.01, 0.03, 0.012],
    a: -0.0024,
    d: [0.7, 0, -0.7],
  },
  {
    c: [-0.014, 0.09, -0.026],
    r: [0.01, 0.03, 0.012],
    a: -0.0024,
    d: [-0.7, 0, -0.7],
  },
  {
    c: [0.006, 0.3, 0.044],
    r: [0.009, 0.12, 0.03],
    a: 0.0008,
    d: [0, 0, 1],
  },
]

const LEG_COLLISION_CAPSULES_RIGHT = [
  {
    c: [-0.003, 0.49, 0.075],
    r: [0.04, 0.046, 0.04],
    a: 1,
    d: [0, 0, 1],
  },
  {
    c: [0.006, 0.028, -0.04],
    r: [0.036, 0.034, 0.03],
    a: 0.8,
    d: [0, -0.3, -0.95],
  },
  {
    c: [-0.005, 0.012, 0.185],
    r: [0.055, 0.022, 0.035],
    a: 0.75,
    d: [0, 0.2, 0.98],
  },
  {
    c: [-0.031, 0.086, 0.008],
    r: [0.016, 0.017, 0.016],
    a: 0.5,
    d: [-1, 0, 0],
  },
  {
    c: [0.046, 0.073, -0.002],
    r: [0.016, 0.017, 0.016],
    a: 0.5,
    d: [1, 0, 0],
  },
]

export interface CapsuleSegment {
  c: number[]
  r: number[]
  a: number
  d: number[]
  flat?: number
}

function raycastCapsuleSegment(
  p_31: CapsuleSegment[],
  p_32: number,
  p_33: number,
  p_34: number,
  p_35: number,
  p_36: number,
  p_37: number,
) {
  let v_116 = 0
  for (const v_117 of p_31) {
    const v_118 = (p_33 - v_117.c[1]) / v_117.r[1]
    if (v_118 > 2.6 || v_118 < -2.6) {
      continue
    }
    const v_119 = (p_32 - v_117.c[0]) / v_117.r[0]
    const v_120 = (p_34 - v_117.c[2]) / v_117.r[2]
    const v_121 = v_119 * v_119 + v_118 * v_118 + v_120 * v_120
    if (v_121 > 7) {
      continue
    }
    const v_122 = Math.min(1, Math.max(0, (p_35 * v_117.d[0] + p_36 * v_117.d[1] + p_37 * v_117.d[2]) / 0.5))
    v_116 += v_117.a * Math.exp(-(v_121 ** (v_117.flat || 1))) * v_122 * v_122 * (3 - v_122 * 2)
  }
  return v_116
}
function raycastSphereSegment(p_38: Float32Array, p_39: Uint32Array, p_40: Int32Array | number[]) {
  const v_123 = computeSmoothNormals(p_38, p_39, p_40)
  const v_124 = p_38.length / 3
  const v_125 = new Float32Array(v_124)
  const v_126 = new Float32Array(v_124 * 2)
  for (let v_127 = 0; v_127 < v_124; v_127++) {
    if (p_40[v_127] === v_127) {
      v_125[v_127] = raycastCapsuleSegment(
        LEG_COLLISION_CAPSULES_LEFT,
        p_38[v_127 * 3],
        p_38[v_127 * 3 + 1],
        p_38[v_127 * 3 + 2],
        v_123[v_127 * 3],
        v_123[v_127 * 3 + 1],
        v_123[v_127 * 3 + 2],
      )
    }
  }
  for (let v_128 = 0; v_128 < v_124; v_128++) {
    const v_129 = p_40[v_128]
    const v_130 = v_125[v_129]
    v_126[v_128 * 2] = Math.max(-1, Math.min(1, -v_130 / 0.0022))
    v_126[v_128 * 2 + 1] = Math.min(
      1,
      raycastCapsuleSegment(
        LEG_COLLISION_CAPSULES_RIGHT,
        p_38[v_129 * 3],
        p_38[v_129 * 3 + 1],
        p_38[v_129 * 3 + 2],
        v_123[v_129 * 3],
        v_123[v_129 * 3 + 1],
        v_123[v_129 * 3 + 2],
      ),
    )
    if (v_130) {
      p_38[v_128 * 3] += v_123[v_128 * 3] * v_130
      p_38[v_128 * 3 + 1] += v_123[v_128 * 3 + 1] * v_130
      p_38[v_128 * 3 + 2] += v_123[v_128 * 3 + 2] * v_130
    }
  }
  return v_126
}
function createIdentityMatrix(p_41: THREE.BufferGeometry) {
  const v_131 = p_41.attributes.normal.array
  const v_132 = v_131.length / 3
  const v_133 = new Float32Array(v_132 * 3)
  for (let v_134 = 0; v_134 < v_132; v_134++) {
    const v_135 = v_131[v_134 * 3]
    const v_136 = v_131[v_134 * 3 + 1]
    const v_137 = v_131[v_134 * 3 + 2]
    const v_138 = -v_136 * v_135
    const v_139 = 1 - v_136 * v_136
    const v_140 = -v_136 * v_137
    const v_141 = Math.hypot(v_138, v_139, v_140)
    const v_142 = -v_137 * v_135
    const v_143 = -v_137 * v_136
    const v_144 = 1 - v_137 * v_137
    const v_145 = Math.hypot(v_142, v_143, v_144) || 1
    const v_146 = THREE.MathUtils.smoothstep(v_141, 0.35, 0.75)
    const v_147 = (v_142 / v_145) * (1 - v_146) + (v_141 > 0.000001 ? v_138 / v_141 : 0) * v_146
    const v_148 = (v_143 / v_145) * (1 - v_146) + (v_141 > 0.000001 ? v_139 / v_141 : 0) * v_146
    const v_149 = (v_144 / v_145) * (1 - v_146) + (v_141 > 0.000001 ? v_140 / v_141 : 0) * v_146
    const v_150 = Math.hypot(v_147, v_148, v_149) || 1
    v_133[v_134 * 3] = v_147 / v_150
    v_133[v_134 * 3 + 1] = v_148 / v_150
    v_133[v_134 * 3 + 2] = v_149 / v_150
  }
  p_41.setAttribute('legTangent', new THREE.BufferAttribute(v_133, 3))
}
function unpackGeometryIndexBuffer(p_42: THREE.BufferGeometry, p_43 = 0.105, p_44 = 0.34) {
  const v_151 = p_42.attributes.position.array
  const v_152 = v_151.length / 3
  const v_153 = 0.01
  const v_154 = Math.ceil(1 / v_153)
  const v_155 = new Float64Array(v_154)
  const v_156 = new Float64Array(v_154)
  const v_157 = new Float64Array(v_154)
  for (let v_165 = 0; v_165 < v_152; v_165++) {
    const v_166 = v_151[v_165 * 3 + 1]
    if (v_166 < p_43) {
      continue
    }
    const v_167 = Math.min(v_154 - 1, Math.floor(v_166 / v_153))
    v_155[v_167] += v_151[v_165 * 3]
    v_156[v_167] += v_151[v_165 * 3 + 2]
    v_157[v_167]++
  }
  const v_158 = new Float64Array(v_154)
  const v_159 = new Float64Array(v_154)
  for (let v_168 = 0; v_168 < v_152; v_168++) {
    const v_169 = v_151[v_168 * 3 + 1]
    if (v_169 < p_43) {
      continue
    }
    const v_170 = Math.min(v_154 - 1, Math.floor(v_169 / v_153))
    const v_171 = v_155[v_170] / v_157[v_170]
    const v_172 = v_156[v_170] / v_157[v_170]
    v_158[v_170] += Math.hypot(v_151[v_168 * 3] - v_171, v_151[v_168 * 3 + 2] - v_172)
    v_159[v_170]++
  }
  const v_160 = new Float64Array(v_154)
  let v_161 = 0
  for (let v_173 = 0; v_173 < v_154; v_173++) {
    if (v_159[v_173] > 0) {
      v_161 = (v_158[v_173] / v_159[v_173]) * Math.PI * 2
    }
    v_160[v_173] = v_161
  }
  const v_162 = v_160.findIndex((p_45: number) => p_45 > 0)
  for (let v_174 = 0; v_174 < v_162; v_174++) {
    v_160[v_174] = v_160[v_162]
  }
  const v_163 = new Float64Array(v_154)
  for (let v_175 = 0; v_175 < v_154; v_175++) {
    let v_176 = 0
    let v_177 = 0
    for (let v_178 = -4; v_178 <= 4; v_178++) {
      const v_179 = Math.min(v_154 - 1, Math.max(0, v_175 + v_178))
      const v_180 = Math.exp(-(v_178 * v_178) / 8)
      v_176 += v_160[v_179] * v_180
      v_177 += v_180
    }
    v_163[v_175] = v_176 / v_177
  }
  const v_164 = new Float32Array(v_152)
  for (let v_181 = 0; v_181 < v_152; v_181++) {
    const v_182 = Math.min(v_154 - 1, Math.max(0, Math.floor(v_151[v_181 * 3 + 1] / v_153)))
    v_164[v_181] = v_163[v_182] / p_44
  }
  p_42.setAttribute('stretch', new THREE.BufferAttribute(v_164, 1))
  return v_163
}
export interface ModelDecodedStocking {
  positions: Float32Array
  uvs: Float32Array
  indices: Uint16Array
}

export interface ModelDecodedSkinTop {
  positions: Float32Array
  indices: Uint16Array
}

export interface DecodedModelBuffers {
  stocking: ModelDecodedStocking
  skinTop: ModelDecodedSkinTop
  wrapData: Int16Array | null
}

function decodeBinaryModelBuffer(p_46: ArrayBuffer): DecodedModelBuffers {
  const v_183 = new Uint8Array(p_46)
  let v_184 = 795582007
  for (let v_196 = 8; v_196 < v_183.length; v_196++) {
    v_184 ^= v_184 << 13
    v_184 ^= v_184 >>> 17
    v_184 ^= v_184 << 5
    v_183[v_196] ^= v_184 & 255
  }
  const [, , v_185, v_186, v_187, v_188, v_189] = new Uint32Array(p_46, 0, 7)
  let v_190 = 28
  const v_191 = (p_47: number) => {
    const v_197 = new Float32Array(p_46, v_190, p_47)
    v_190 += p_47 * 4
    return v_197
  }
  const v_192 = (p_48: number) => {
    const v_198 = new Uint16Array(p_46, v_190, p_48)
    v_190 += p_48 * 2
    return v_198
  }
  const stockingPositions = v_191(v_185 * 3)
  const stockingUvs = v_191(v_185 * 2)
  const skinTopPositions = v_191(v_187 * 3)
  const stockingIndices = v_192(v_186)
  const skinTopIndices = v_192(v_188)
  const v_193 = {
    positions: stockingPositions,
    uvs: stockingUvs,
    indices: stockingIndices,
  }
  const v_194 = {
    positions: skinTopPositions,
    indices: skinTopIndices,
  }
  const v_195 = v_189 ? new Int16Array(p_46, v_190, v_189) : null
  return {
    stocking: v_193,
    skinTop: v_194,
    wrapData: v_195,
  }
}
function parseStockingAndSkinOBJ(
  p_49: Uint32Array,
  p_50: Uint32Array,
  p_51: Float32Array,
  p_52: Int32Array | number[],
  p_53: number,
) {
  const v_199 = p_49.length / 3
  const v_200 = new Uint8Array(v_199)
  const v_201 = new Set<number>()
  const v_202 = (p_54: number, p_55: number) => {
    const v_p54 = p_52[p_54]
    const v_p55 = p_52[p_55]
    if (v_p54 < v_p55) {
      return v_p54 * 2097152 + v_p55
    }
    return v_p55 * 2097152 + v_p54
  }
  for (let v_204 = 0; v_204 < v_199; v_204++) {
    const v_205 = p_49[v_204 * 3]
    const v_206 = p_49[v_204 * 3 + 1]
    const v_207 = p_49[v_204 * 3 + 2]
    if (Math.min(p_51[v_205 * 3 + 1], p_51[v_206 * 3 + 1], p_51[v_207 * 3 + 1]) < p_53) {
      v_200[v_204] = 1
      v_201.add(v_202(v_205, v_206))
      v_201.add(v_202(v_206, v_207))
      v_201.add(v_202(v_207, v_205))
    }
  }
  const v_203: number[] = []
  for (let v_208 = 0; v_208 < v_199; v_208++) {
    const v_209 = v_208 * 12
    const v_210 = p_49[v_208 * 3]
    const v_211 = p_49[v_208 * 3 + 1]
    const v_212 = p_49[v_208 * 3 + 2]
    const v_213 = p_50[v_209 + 1]
    const v_214 = p_50[v_209 + 2]
    const v_215 = p_50[v_209 + 4]
    const v_216 = v_201.has(v_202(v_210, v_211))
    const v_217 = v_201.has(v_202(v_211, v_212))
    const v_218 = v_201.has(v_202(v_212, v_210))
    const v_219 = (v_216 ? 1 : 0) + (v_217 ? 1 : 0) + (v_218 ? 1 : 0)
    if (v_200[v_208] || v_219 === 3) {
      for (let v_220 = 0; v_220 < 12; v_220++) {
        v_203.push(p_50[v_209 + v_220])
      }
    } else if (v_219 === 0) {
      v_203.push(v_210, v_211, v_212)
    } else if (v_219 === 1) {
      if (v_216) {
        v_203.push(v_210, v_213, v_212, v_213, v_211, v_212)
      } else if (v_217) {
        v_203.push(v_211, v_215, v_210, v_215, v_212, v_210)
      } else {
        v_203.push(v_212, v_214, v_211, v_214, v_210, v_211)
      }
    } else if (v_216) {
      if (v_217) {
        v_203.push(v_211, v_215, v_213, v_215, v_212, v_213, v_212, v_210, v_213)
      } else {
        v_203.push(v_210, v_213, v_214, v_213, v_211, v_214, v_211, v_212, v_214)
      }
    } else {
      v_203.push(v_212, v_214, v_215, v_214, v_210, v_215, v_210, v_211, v_215)
    }
  }
  return new Uint32Array(v_203)
}
async function fetchAndProcessModel(p_56: string, p_57?: { levels?: number }) {
  const v_221 = await fetch(p_56)
  return buildLegMeshesAndCollision(
    p_56.endsWith('.bin') ? decodeBinaryModelBuffer(await v_221.arrayBuffer()) : await v_221.json(),
    p_57,
  )
}

export interface RawStockingInput {
  positions: ArrayLike<number>
  uvs: ArrayLike<number>
  indices: ArrayLike<number>
}

export interface RawSkinTopInput {
  positions: ArrayLike<number>
  indices: ArrayLike<number>
}

export interface RawModelInput {
  stocking: RawStockingInput
  skinTop: RawSkinTopInput
  wrapData?: Int16Array | null
  wrap?: string
}

interface MeshIntermediate {
  pos: Float32Array
  uv: Float32Array | null
  idx: Uint32Array
}

export interface LegGeometryData {
  stocking: THREE.BufferGeometry
  stockingLow: THREE.BufferGeometry
  skin: THREE.BufferGeometry
  circumference: Float64Array
  collision: {
    pos: Float32Array
    uv: Float32Array | null
    idx: Uint32Array
    nrm: Float32Array
  }
}

function buildLegMeshesAndCollision(p_58: RawModelInput, { levels: p_59 = 2 } = {}): LegGeometryData {
  const v_222 = p_58.wrapData || (p_58.wrap ? decodeBase64Float32Array(p_58.wrap) : null)
  let v_223: MeshIntermediate = {
    pos: new Float32Array(p_58.stocking.positions),
    uv: new Float32Array(p_58.stocking.uvs),
    idx: new Uint32Array(p_58.stocking.indices),
  }
  const v_224 = computeBoundingBoxFromPositions(v_223.pos)
  v_223 = subdivideMeshMidpoint(v_223.pos, v_223.uv, v_223.idx)
  const v_225 = packCollisionTriangles(v_223.pos, v_222)
  const v_226 = buildVertexWeldMap(v_225.pos)
  transformGeometryVertices(v_225.pos, v_224)
  const v_227 = raycastSphereSegment(v_225.pos, v_223.idx, v_226)
  const v_228 = {
    pos: v_225.pos,
    uv: v_223.uv,
    idx: v_223.idx,
    nrm: computeSmoothNormals(v_225.pos, v_223.idx, v_226),
  }
  for (let v_236 = 1; v_236 < p_59; v_236++) {
    v_223 = subdivideMeshMidpoint(v_223.pos, v_223.uv, v_223.idx)
  }
  const v_229 = p_59 >= 2 ? packCollisionTriangles(v_223.pos, v_222) : v_225
  const v_230 = p_59 >= 2 ? buildVertexWeldMap(v_229.pos) : v_226
  let v_231 = v_227
  if (p_59 >= 2) {
    transformGeometryVertices(v_229.pos, v_224)
    v_231 = raycastSphereSegment(v_229.pos, v_223.idx, v_230)
  }
  const v_232 = buildCollisionMeshBVH(v_229.pos, v_223.uv, v_223.idx, v_230)
  v_232.setAttribute('gapNail', new THREE.BufferAttribute(v_229.gapNail, 2))
  v_232.setAttribute('skinFx', new THREE.BufferAttribute(v_231, 2))
  createIdentityMatrix(v_232)
  const v_233 = unpackGeometryIndexBuffer(v_232)
  const v_234 = new THREE.BufferGeometry()
  for (const v_237 of Object.keys(v_232.attributes)) {
    v_234.setAttribute(v_237, v_232.attributes[v_237])
  }
  v_234.setIndex(new THREE.BufferAttribute(v_228.idx, 1))
  v_234.boundingSphere = v_232.boundingSphere
  v_234.boundingBox = v_232.boundingBox
  if (p_59 >= 2) {
    v_232.setIndex(new THREE.BufferAttribute(parseStockingAndSkinOBJ(v_228.idx, v_223.idx, v_229.pos, v_230, 0.24), 1))
  }
  const v_235 = buildCollisionMeshBVH(
    transformGeometryVertices(new Float32Array(p_58.skinTop.positions), v_224),
    null,
    new Uint32Array(p_58.skinTop.indices),
  )
  createIdentityMatrix(v_235)
  v_235.setAttribute(
    'stretch',
    new THREE.BufferAttribute(new Float32Array(v_235.attributes.position.count).fill(1.5), 1),
  )
  v_235.setAttribute('gapNail', new THREE.BufferAttribute(new Float32Array(v_235.attributes.position.count * 2), 2))
  v_235.setAttribute('skinFx', new THREE.BufferAttribute(new Float32Array(v_235.attributes.position.count * 2), 2))
  v_235.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(v_235.attributes.position.count * 2).fill(-1), 2))
  return {
    stocking: v_232,
    stockingLow: v_234,
    skin: v_235,
    circumference: v_233,
    collision: v_228,
  }
}

export {
  buildCollisionMeshBVH,
  buildLegMeshesAndCollision,
  buildVertexWeldMap,
  computeBoundingBoxFromPositions,
  computeSmoothNormals,
  createIdentityMatrix,
  decodeBase64Float32Array,
  decodeBinaryModelBuffer,
  fetchAndProcessModel,
  LEG_BOUNDS_CONFIG,
  LEG_COLLISION_CAPSULES_LEFT,
  LEG_COLLISION_CAPSULES_RIGHT,
  packCollisionTriangles,
  parseStockingAndSkinOBJ,
  raycastCapsuleSegment,
  raycastSphereSegment,
  subdivideMeshMidpoint,
  THREE,
  transformGeometryVertices,
  unpackGeometryIndexBuffer,
  WELD_EPSILON,
}
