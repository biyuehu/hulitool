// 雨丝 Wet Denier Lab — 骨骼逆向动力学与姿态控制器 (Rigging, IK & Body Posing)
import * as THREE from 'three'
import {
  BONE_JOINTS_CONFIG,
  CAMERA_DEFAULT_Y,
  CAMERA_DEFAULT_Z,
  CAMERA_TARGET_WAYPOINTS,
  DEFAULT_POSE_NAME,
  easeOutCubic,
  POSE_PRESETS_CONFIG,
  POSE_TRANSITION_DURATION,
} from './constants'
import { calculateWaterSurfaceHeight, GLSL_COMMON_SKINNING } from './shaders'

export { easeOutCubic }

export interface PoseLegData {
  x?: number
  z?: number
  yaw?: number
  roll?: number
  pitch?: number
  knee?: number
  heel?: number
  ankle?: number
  toe?: number
  reach?: boolean
  [key: string]: unknown
}

export interface PoseMatrixResult {
  x: number
  z: number
  yaw: number
  roll: number
  pitch: number
  knee: number
  ankle: number
  ev: number
  toe: number
  T: number[]
  A: number[]
  K: number[]
  H: number[]
  on: number
}

const DEG_TO_RAD = Math.PI / 180
const formatFloat4 = (p_60: number) => p_60.toFixed(4)
const formatVec3GLSL = (p_61: number[]) => `vec3(${p_61.map(formatFloat4).join(', ')})`
const createRotXMatrix3 = (p_62: number) => {
  const v_238 = Math.cos(p_62)
  const v_239 = Math.sin(p_62)
  return [1, 0, 0, 0, v_238, -v_239, 0, v_239, v_238]
}
const createRotYMatrix3 = (p_63: number) => {
  const v_240 = Math.cos(p_63)
  const v_241 = Math.sin(p_63)
  return [v_240, 0, v_241, 0, 1, 0, -v_241, 0, v_240]
}
const createRotZMatrix3 = (p_64: number) => {
  const v_242 = Math.cos(p_64)
  const v_243 = Math.sin(p_64)
  return [v_242, -v_243, 0, v_243, v_242, 0, 0, 0, 1]
}
function multiplyMatrix3(p_65: number[] | Float64Array, p_66: number[] | Float64Array) {
  const v_244 = new Array(9)
  for (let v_245 = 0; v_245 < 3; v_245++) {
    for (let v_246 = 0; v_246 < 3; v_246++) {
      v_244[v_245 * 3 + v_246] =
        p_65[v_245 * 3] * p_66[v_246] + p_65[v_245 * 3 + 1] * p_66[3 + v_246] + p_65[v_245 * 3 + 2] * p_66[6 + v_246]
    }
  }
  return v_244
}
const POSE_CHANNEL_NAMES = ['x', 'z', 'yaw', 'roll', 'pitch', 'knee', 'heel', 'ankle', 'toe']
function evaluateJointTransforms(p_67: PoseLegData, p_68: PoseLegData, p_69: number, p_70: PoseLegData = {}) {
  for (const v_247 of POSE_CHANNEL_NAMES) {
    p_70[v_247] =
      ((p_67[v_247] as number) || 0) + (((p_68[v_247] as number) || 0) - ((p_67[v_247] as number) || 0)) * p_69
  }
  return p_70
}
function computePoseMatrices(p_71: PoseLegData): PoseMatrixResult {
  const v_248 = (p_71.yaw || 0) * DEG_TO_RAD
  const v_249 = (p_71.roll || 0) * DEG_TO_RAD
  const v_250 = (p_71.pitch || 0) * DEG_TO_RAD
  const v_251 = (p_71.knee || 0) * DEG_TO_RAD
  const v_252 = (p_71.heel || 0) * DEG_TO_RAD
  const v_253 = multiplyMatrix3(
    multiplyMatrix3(createRotYMatrix3(v_248), createRotZMatrix3(v_249)),
    createRotXMatrix3(v_250),
  )
  const v_254 = multiplyMatrix3(v_253, createRotXMatrix3(v_251))
  const v_255 = v_254[3]
  const v_256 = v_254[4]
  const v_257 = v_254[5]
  const v_258 = Math.asin(Math.max(-1, Math.min(1, v_257)))
  const v_259 = Math.atan2(-v_255, v_256)
  const v_260 = v_258 + v_252 + (p_71.ankle || 0) * DEG_TO_RAD
  const v_261 = -v_252 + (p_71.toe || 0) * DEG_TO_RAD
  return {
    x: p_71.x || 0,
    z: p_71.z || 0,
    yaw: v_248,
    roll: v_249,
    pitch: v_250,
    knee: v_251,
    ankle: v_260,
    ev: v_259,
    toe: v_261,
    T: createRotXMatrix3(v_261),
    A: multiplyMatrix3(createRotZMatrix3(v_259), createRotXMatrix3(v_260)),
    K: createRotXMatrix3(v_251),
    H: v_253,
    on: v_251 || v_260 || v_259 || v_261 ? 1 : 0,
  }
}
const CURRENT_POSE_MATRICES = {
  x: 0,
  y: 0,
  z: 0,
  J: new Float64Array(9),
}
const TARGET_POSE_MATRICES = new Float64Array(9)
function lerpPoseMatrices(p_72: number, p_73: number, p_74: number) {
  const v_262 = Math.min(1, Math.max(0, (p_74 - p_72) / (p_73 - p_72)))
  return v_262 * v_262 * (3 - v_262 * 2)
}
function slerpQuaternions(p_75: number, p_76: number, p_77: number) {
  const v_263 = Math.min(1, Math.max(0, (p_77 - p_75) / (p_76 - p_75)))
  return (v_263 * 6 * (1 - v_263)) / (p_76 - p_75)
}
function applyBoneWeights(p_78: number[], p_79: number[], p_80: number, p_81: number, p_82: number, p_83: boolean) {
  const v_264 = CURRENT_POSE_MATRICES.x - p_79[0]
  const v_265 = CURRENT_POSE_MATRICES.y - p_79[1]
  const v_266 = CURRENT_POSE_MATRICES.z - p_79[2]
  const v_267 = p_78[0] * v_264 + p_78[1] * v_265 + p_78[2] * v_266 - v_264
  const v_268 = p_78[3] * v_264 + p_78[4] * v_265 + p_78[5] * v_266 - v_265
  const v_269 = p_78[6] * v_264 + p_78[7] * v_265 + p_78[8] * v_266 - v_266
  if (p_83) {
    const v_270 = CURRENT_POSE_MATRICES.J
    for (let v_271 = 0; v_271 < 3; v_271++) {
      const v_272 = p_80 * p_78[v_271 * 3] + (v_271 === 0 ? 1 - p_80 : 0)
      const v_273 = p_80 * p_78[v_271 * 3 + 1] + (v_271 === 1 ? 1 - p_80 : 0)
      const v_274 = p_80 * p_78[v_271 * 3 + 2] + (v_271 === 2 ? 1 - p_80 : 0)
      const v_275 = v_271 === 0 ? v_267 : v_271 === 1 ? v_268 : v_269
      TARGET_POSE_MATRICES[v_271 * 3] = v_272 * v_270[0] + v_273 * v_270[3] + v_274 * v_270[6]
      TARGET_POSE_MATRICES[v_271 * 3 + 1] = v_272 * v_270[1] + v_273 * v_270[4] + v_274 * v_270[7] + v_275 * p_81
      TARGET_POSE_MATRICES[v_271 * 3 + 2] = v_272 * v_270[2] + v_273 * v_270[5] + v_274 * v_270[8] + v_275 * p_82
    }
    v_270.set(TARGET_POSE_MATRICES)
  }
  CURRENT_POSE_MATRICES.x += p_80 * v_267
  CURRENT_POSE_MATRICES.y += p_80 * v_268
  CURRENT_POSE_MATRICES.z += p_80 * v_269
}
function solveInverseKinematics(p_84: PoseMatrixResult, p_85: number, p_86: number, p_87: number, p_88: boolean) {
  CURRENT_POSE_MATRICES.x = p_85
  CURRENT_POSE_MATRICES.y = p_86
  CURRENT_POSE_MATRICES.z = p_87
  if (p_88) {
    const v_277 = CURRENT_POSE_MATRICES.J
    v_277[0] = v_277[4] = v_277[8] = 1
    v_277[1] = v_277[2] = v_277[3] = v_277[5] = v_277[6] = v_277[7] = 0
  }
  if (!p_84.on) {
    return
  }
  const v_276 = BONE_JOINTS_CONFIG
  if (p_84.toe && p_87 > v_276.toeZ[0] && p_86 < v_276.toeY[1]) {
    const v_278 = lerpPoseMatrices(v_276.toeZ[0], v_276.toeZ[1], p_87)
    const v_279 = lerpPoseMatrices(v_276.toeY[0], v_276.toeY[1], p_86)
    applyBoneWeights(
      p_84.T,
      v_276.toe,
      v_278 * (1 - v_279),
      -v_278 * slerpQuaternions(v_276.toeY[0], v_276.toeY[1], p_86),
      slerpQuaternions(v_276.toeZ[0], v_276.toeZ[1], p_87) * (1 - v_279),
      p_88,
    )
  }
  if ((p_84.ankle || p_84.ev) && p_86 < v_276.ankleY[1]) {
    applyBoneWeights(
      p_84.A,
      v_276.ankle,
      1 - lerpPoseMatrices(v_276.ankleY[0], v_276.ankleY[1], p_86),
      -slerpQuaternions(v_276.ankleY[0], v_276.ankleY[1], p_86),
      0,
      p_88,
    )
  }
  if (p_84.knee && p_86 < v_276.kneeY[1]) {
    applyBoneWeights(
      p_84.K,
      v_276.knee,
      1 - lerpPoseMatrices(v_276.kneeY[0], v_276.kneeY[1], p_86),
      -slerpQuaternions(v_276.kneeY[0], v_276.kneeY[1], p_86),
      0,
      p_88,
    )
  }
}
function computeJointRestOffsets(
  p_89: PoseMatrixResult,
  p_90: number,
  p_91: number,
  p_92: Float64Array | number[] = new Float64Array(16),
) {
  const v_280 = p_89.H
  const v_281 = BONE_JOINTS_CONFIG.hip
  const v_282 = p_90 < 0 ? -1 : 1
  for (let v_283 = 0; v_283 < 3; v_283++) {
    p_92[v_283 * 4] = v_282 * v_280[v_283]
    p_92[v_283 * 4 + 1] = v_280[3 + v_283]
    p_92[v_283 * 4 + 2] = v_280[6 + v_283]
    p_92[v_283 * 4 + 3] = 0
  }
  p_92[12] = v_282 * p_89.x - v_282 * (v_280[0] * v_281[0] + v_280[1] * v_281[1] + v_280[2] * v_281[2])
  p_92[13] = v_281[1] + p_91 - (v_280[3] * v_281[0] + v_280[4] * v_281[1] + v_280[5] * v_281[2])
  p_92[14] = v_281[2] + p_89.z - (v_280[6] * v_281[0] + v_280[7] * v_281[1] + v_280[8] * v_281[2])
  p_92[15] = 1
  return p_92
}
function transformSkinVertex(p_93: ArrayLike<number>, p_94: number[], p_95: PoseMatrixResult, p_96: number) {
  const v_284 = p_95.H
  const v_285 = BONE_JOINTS_CONFIG.hip
  let v_286 = Number.POSITIVE_INFINITY
  for (let v_287 = 0; v_287 < p_94.length; v_287++) {
    const v_288 = p_94[v_287] * 3
    solveInverseKinematics(p_95, p_93[v_288], p_93[v_288 + 1], p_93[v_288 + 2], false)
    const v_289 =
      v_284[3] * (CURRENT_POSE_MATRICES.x - v_285[0]) +
      v_284[4] * (CURRENT_POSE_MATRICES.y - v_285[1]) +
      v_284[5] * (CURRENT_POSE_MATRICES.z - v_285[2]) +
      v_285[1]
    if (v_289 < v_286) {
      v_286 = v_289
    }
  }
  return p_96 - v_286
}
function skinAndDeformGeometry(
  p_97: ArrayLike<number>,
  p_98: ArrayLike<number>,
  p_99: PoseMatrixResult,
  p_100: number,
  p_101: number,
  p_102: Float32Array,
  p_103: Float32Array | null,
  p_104 = 0,
) {
  const v_290 = computeJointRestOffsets(p_99, p_100, p_101)
  const v_291 = p_97.length / 3
  const v_292 = CURRENT_POSE_MATRICES.J
  for (let v_293 = 0; v_293 < v_291; v_293++) {
    const v_294 = v_293 * 3
    const v_295 = (p_104 + v_293) * 3
    solveInverseKinematics(p_99, p_97[v_294], p_97[v_294 + 1], p_97[v_294 + 2], !!p_103)
    const v_296 = CURRENT_POSE_MATRICES.x
    const v_297 = CURRENT_POSE_MATRICES.y
    const v_298 = CURRENT_POSE_MATRICES.z
    p_102[v_295] = v_290[0] * v_296 + v_290[4] * v_297 + v_290[8] * v_298 + v_290[12]
    p_102[v_295 + 1] = v_290[1] * v_296 + v_290[5] * v_297 + v_290[9] * v_298 + v_290[13]
    p_102[v_295 + 2] = v_290[2] * v_296 + v_290[6] * v_297 + v_290[10] * v_298 + v_290[14]
    if (!p_103) {
      continue
    }
    const v_299 = p_98[v_294]
    const v_300 = p_98[v_294 + 1]
    const v_301 = p_98[v_294 + 2]
    const v_302 =
      (v_292[4] * v_292[8] - v_292[5] * v_292[7]) * v_299 -
      (v_292[3] * v_292[8] - v_292[5] * v_292[6]) * v_300 +
      (v_292[3] * v_292[7] - v_292[4] * v_292[6]) * v_301
    const v_303 =
      -(v_292[1] * v_292[8] - v_292[2] * v_292[7]) * v_299 +
      (v_292[0] * v_292[8] - v_292[2] * v_292[6]) * v_300 -
      (v_292[0] * v_292[7] - v_292[1] * v_292[6]) * v_301
    const v_304 =
      (v_292[1] * v_292[5] - v_292[2] * v_292[4]) * v_299 -
      (v_292[0] * v_292[5] - v_292[2] * v_292[3]) * v_300 +
      (v_292[0] * v_292[4] - v_292[1] * v_292[3]) * v_301
    const v_305 = v_290[0] * v_302 + v_290[4] * v_303 + v_290[8] * v_304
    const v_306 = v_290[1] * v_302 + v_290[5] * v_303 + v_290[9] * v_304
    const v_307 = v_290[2] * v_302 + v_290[6] * v_303 + v_290[10] * v_304
    const v_308 = Math.hypot(v_305, v_306, v_307) || 1
    p_103[v_295] = v_305 / v_308
    p_103[v_295 + 1] = v_306 / v_308
    p_103[v_295 + 2] = v_307 / v_308
  }
}
function updateSkinnedNormals(
  p_105: PoseMatrixResult,
  p_106: number,
  p_107: number,
  p_108: number,
  p_109: number,
  p_110: number,
  p_111: number[] = [0, 0, 0],
) {
  const v_309 = computeJointRestOffsets(p_105, p_106, p_107)
  solveInverseKinematics(p_105, p_108, p_109, p_110, false)
  p_111[0] =
    v_309[0] * CURRENT_POSE_MATRICES.x +
    v_309[4] * CURRENT_POSE_MATRICES.y +
    v_309[8] * CURRENT_POSE_MATRICES.z +
    v_309[12]
  p_111[1] =
    v_309[1] * CURRENT_POSE_MATRICES.x +
    v_309[5] * CURRENT_POSE_MATRICES.y +
    v_309[9] * CURRENT_POSE_MATRICES.z +
    v_309[13]
  p_111[2] =
    v_309[2] * CURRENT_POSE_MATRICES.x +
    v_309[6] * CURRENT_POSE_MATRICES.y +
    v_309[10] * CURRENT_POSE_MATRICES.z +
    v_309[14]
  return p_111
}
function skinCollisionSpheres(p_112: PoseLegData[], p_113: ArrayLike<number>, p_114: number[], p_115: number) {
  p_112.forEach((p_116: PoseLegData, p_117: number) => {
    if (!p_116.reach) {
      return
    }
    const v_310 = transformSkinVertex(p_113, p_114, computePoseMatrices(p_112[1 - p_117]), p_115)
    let v_311 = 0
    let v_312 = 80
    if (
      transformSkinVertex(
        p_113,
        p_114,
        computePoseMatrices({
          ...p_116,
          knee: 0,
        }),
        p_115,
      ) <= v_310
    ) {
      p_116.knee = 0
      return
    }
    for (let v_313 = 0; v_313 < 24; v_313++) {
      const v_314 = (v_311 + v_312) / 2
      if (
        transformSkinVertex(
          p_113,
          p_114,
          computePoseMatrices({
            ...p_116,
            knee: v_314,
          }),
          p_115,
        ) > v_310
      ) {
        v_311 = v_314
      } else {
        v_312 = v_314
      }
    }
    p_116.knee = (v_311 + v_312) / 2
  })
  return p_112
}

export interface CollisionMeshInput {
  pos: Float32Array
  nrm: Float32Array
  uv: Float32Array
  idx: Uint32Array
  ry?: Float32Array | null
  legTris?: number
}

export interface CollisionHitResult {
  x: number
  y: number
  z: number
  nx: number
  ny: number
  nz: number
  u: number
  v: number
  tri: number
  dist: number
  side: number
  leg: number
  ry: number
  t: number
}

class CollisionMeshGeometry {
  pos: Float32Array
  nrm: Float32Array
  uv: Float32Array
  idx: Uint32Array
  ry: Float32Array | null
  legTris: number
  cell: number
  triCount: number
  triC: Float32Array
  triUV: Float32Array
  triIsland: Int32Array
  islandCount: number
  mark: Int32Array
  query: number
  min: [number, number, number]
  max: [number, number, number]
  dims: [number, number, number]
  cellStart: Int32Array
  cellTris: Int32Array
  active = 0
  hit: CollisionHitResult
  _range?: Int32Array
  _fill2?: Int32Array

  constructor(
    {
      pos: p_221,
      nrm: p_222,
      uv: p_223,
      idx: p_224,
      ry: p_225 = null,
      legTris: p_226 = Number.POSITIVE_INFINITY,
    }: CollisionMeshInput,
    p_227 = 0.012,
  ) {
    this.pos = p_221
    this.nrm = p_222
    this.uv = p_223
    this.idx = p_224
    this.ry = p_225
    this.legTris = p_226
    this.cell = p_227
    this.triCount = p_224.length / 3
    const v_561 = this.triCount
    this.triC = new Float32Array(v_561 * 4)
    this.triUV = new Float32Array(v_561 * 4)
    for (let v_565 = 0; v_565 < v_561; v_565++) {
      const v_566 = p_224[v_565 * 3] * 2
      const v_567 = p_224[v_565 * 3 + 1] * 2
      const v_568 = p_224[v_565 * 3 + 2] * 2
      const v_569 = v_565 * 4
      this.triUV[v_569] = Math.min(p_223[v_566], p_223[v_567], p_223[v_568])
      this.triUV[v_569 + 1] = Math.min(p_223[v_566 + 1], p_223[v_567 + 1], p_223[v_568 + 1])
      this.triUV[v_569 + 2] = Math.max(p_223[v_566], p_223[v_567], p_223[v_568])
      this.triUV[v_569 + 3] = Math.max(p_223[v_566 + 1], p_223[v_567 + 1], p_223[v_568 + 1])
    }
    const v_562 = new Int32Array(p_221.length / 3)
    for (let v_570 = 0; v_570 < v_562.length; v_570++) {
      v_562[v_570] = v_570
    }
    const v_563 = (p_228: number) => {
      let v_curr = p_228
      while (v_562[v_curr] !== v_curr) {
        v_562[v_curr] = v_562[v_562[v_curr]]
        v_curr = v_562[v_curr]
      }
      return v_curr
    }
    for (let v_571 = 0; v_571 < v_561; v_571++) {
      const v_572 = v_563(p_224[v_571 * 3])
      const v_573 = v_563(p_224[v_571 * 3 + 1])
      const v_574 = v_563(p_224[v_571 * 3 + 2])
      v_562[v_573] = v_572
      v_562[v_563(v_574)] = v_572
    }
    const v_564 = new Map()
    this.triIsland = new Int32Array(v_561)
    for (let v_575 = 0; v_575 < v_561; v_575++) {
      const v_576 = v_563(p_224[v_575 * 3])
      if (!v_564.has(v_576)) {
        v_564.set(v_576, v_564.size)
      }
      this.triIsland[v_575] = v_564.get(v_576)
    }
    this.islandCount = v_564.size
    this.mark = new Int32Array(v_561)
    this.query = 0
    this.min = [0, 0, 0]
    this.max = [0, 0, 0]
    this.dims = [1, 1, 1]
    this.cellStart = new Int32Array(2)
    this.cellTris = new Int32Array(0)
    this.hit = {
      x: 0,
      y: 0,
      z: 0,
      nx: 0,
      ny: 1,
      nz: 0,
      u: 0,
      v: 0,
      tri: -1,
      dist: Number.POSITIVE_INFINITY,
      side: 1,
      leg: 0,
      ry: 0,
      t: 0,
    }
    this.rebuild()
  }
  rebuild(p_229: number = this.triCount) {
    const v_577 = this.pos
    const v_578 = this.idx
    const v_579 = this.triC
    const v_580 = this.cell
    this.active = p_229
    let v_581 = Number.POSITIVE_INFINITY
    let v_582 = Number.POSITIVE_INFINITY
    let v_583 = Number.POSITIVE_INFINITY
    let v_584 = Number.NEGATIVE_INFINITY
    let v_585 = Number.NEGATIVE_INFINITY
    let v_586 = Number.NEGATIVE_INFINITY
    for (let v_602 = 0; v_602 < p_229; v_602++) {
      const v_603 = v_578[v_602 * 3] * 3
      const v_604 = v_578[v_602 * 3 + 1] * 3
      const v_605 = v_578[v_602 * 3 + 2] * 3
      const v_606 = (v_577[v_603] + v_577[v_604] + v_577[v_605]) / 3
      const v_607 = (v_577[v_603 + 1] + v_577[v_604 + 1] + v_577[v_605 + 1]) / 3
      const v_608 = (v_577[v_603 + 2] + v_577[v_604 + 2] + v_577[v_605 + 2]) / 3
      const v_609 = Math.sqrt(
        Math.max(
          (v_577[v_603] - v_606) ** 2 + (v_577[v_603 + 1] - v_607) ** 2 + (v_577[v_603 + 2] - v_608) ** 2,
          (v_577[v_604] - v_606) ** 2 + (v_577[v_604 + 1] - v_607) ** 2 + (v_577[v_604 + 2] - v_608) ** 2,
          (v_577[v_605] - v_606) ** 2 + (v_577[v_605 + 1] - v_607) ** 2 + (v_577[v_605 + 2] - v_608) ** 2,
        ),
      )
      const v_610 = v_602 * 4
      v_579[v_610] = v_606
      v_579[v_610 + 1] = v_607
      v_579[v_610 + 2] = v_608
      v_579[v_610 + 3] = v_609
      if (v_606 - v_609 < v_581) {
        v_581 = v_606 - v_609
      }
      if (v_606 + v_609 > v_584) {
        v_584 = v_606 + v_609
      }
      if (v_607 - v_609 < v_582) {
        v_582 = v_607 - v_609
      }
      if (v_607 + v_609 > v_585) {
        v_585 = v_607 + v_609
      }
      if (v_608 - v_609 < v_583) {
        v_583 = v_608 - v_609
      }
      if (v_608 + v_609 > v_586) {
        v_586 = v_608 + v_609
      }
    }
    const v_587 = 0.03
    this.min[0] = v_581 - v_587
    this.min[1] = v_582 - v_587
    this.min[2] = v_583 - v_587
    this.max[0] = v_584 + v_587
    this.max[1] = v_585 + v_587
    this.max[2] = v_586 + v_587
    for (let v_611 = 0; v_611 < 3; v_611++) {
      this.dims[v_611] = Math.max(1, Math.ceil((this.max[v_611] - this.min[v_611]) / v_580))
    }
    const v_588 = this.dims[0]
    const v_589 = this.dims[1]
    const v_590 = this.dims[2]
    const v_591 = v_588 * v_589 * v_590
    const v_592 = this.min[0]
    const v_593 = this.min[1]
    const v_594 = this.min[2]
    const v_595 = 1 / v_580
    const v_596 = (p_230: number, p_231: number, p_232: number) => {
      const v_612 = Math.floor((p_230 - p_231) * v_595)
      if (v_612 < 0) {
        return 0
      }
      if (v_612 >= p_232) {
        return p_232 - 1
      }
      return v_612
    }
    const v_597 = v_591 + 1 === this.cellStart.length ? this.cellStart.fill(0) : new Int32Array(v_591 + 1)
    if (!this._range || this._range.length < p_229 * 6) {
      this._range = new Int32Array(this.triCount * 6)
    }
    const v_598 = this._range
    let v_599 = 0
    for (let v_613 = 0; v_613 < p_229; v_613++) {
      const v_614 = v_578[v_613 * 3] * 3
      const v_615 = v_578[v_613 * 3 + 1] * 3
      const v_616 = v_578[v_613 * 3 + 2] * 3
      const v_617 = v_613 * 6
      const v_618 = v_596(Math.min(v_577[v_614], v_577[v_615], v_577[v_616]) - 0.002, v_592, v_588)
      const v_619 = v_596(Math.max(v_577[v_614], v_577[v_615], v_577[v_616]) + 0.002, v_592, v_588)
      const v_620 = v_596(Math.min(v_577[v_614 + 1], v_577[v_615 + 1], v_577[v_616 + 1]) - 0.002, v_593, v_589)
      const v_621 = v_596(Math.max(v_577[v_614 + 1], v_577[v_615 + 1], v_577[v_616 + 1]) + 0.002, v_593, v_589)
      const v_622 = v_596(Math.min(v_577[v_614 + 2], v_577[v_615 + 2], v_577[v_616 + 2]) - 0.002, v_594, v_590)
      const v_623 = v_596(Math.max(v_577[v_614 + 2], v_577[v_615 + 2], v_577[v_616 + 2]) + 0.002, v_594, v_590)
      v_598[v_617] = v_618
      v_598[v_617 + 1] = v_619
      v_598[v_617 + 2] = v_620
      v_598[v_617 + 3] = v_621
      v_598[v_617 + 4] = v_622
      v_598[v_617 + 5] = v_623
      for (let v_624 = v_622; v_624 <= v_623; v_624++) {
        for (let v_625 = v_620; v_625 <= v_621; v_625++) {
          for (let v_626 = v_618; v_626 <= v_619; v_626++) {
            v_597[v_626 + v_588 * (v_625 + v_589 * v_624) + 1]++
          }
        }
      }
      v_599 += (v_619 - v_618 + 1) * (v_621 - v_620 + 1) * (v_623 - v_622 + 1)
    }
    for (let v_627 = 0; v_627 < v_591; v_627++) {
      v_597[v_627 + 1] += v_597[v_627]
    }
    this.cellStart = v_597
    if (this.cellTris.length < v_599) {
      this.cellTris = new Int32Array(Math.ceil(v_599 * 1.2))
    }
    if (!this._fill2 || this._fill2.length < v_591) {
      this._fill2 = new Int32Array(v_591)
    }
    const v_600 = this._fill2
    v_600.set(v_597.subarray(0, v_591))
    const v_601 = this.cellTris
    for (let v_628 = 0; v_628 < p_229; v_628++) {
      const v_629 = v_628 * 6
      for (let v_630 = v_598[v_629 + 4]; v_630 <= v_598[v_629 + 5]; v_630++) {
        for (let v_631 = v_598[v_629 + 2]; v_631 <= v_598[v_629 + 3]; v_631++) {
          for (let v_632 = v_598[v_629]; v_632 <= v_598[v_629 + 1]; v_632++) {
            v_601[v_600[v_632 + v_588 * (v_631 + v_589 * v_630)]++] = v_628
          }
        }
      }
    }
  }
  _cx(p_233: number) {
    const v_633 = Math.floor((p_233 - this.min[0]) / this.cell)
    const v_634 = this.dims[0]
    if (v_633 < 0) {
      return 0
    }
    if (v_633 >= v_634) {
      return v_634 - 1
    }
    return v_633
  }
  _cy(p_234: number) {
    const v_635 = Math.floor((p_234 - this.min[1]) / this.cell)
    const v_636 = this.dims[1]
    if (v_635 < 0) {
      return 0
    }
    if (v_635 >= v_636) {
      return v_636 - 1
    }
    return v_635
  }
  _cz(p_235: number) {
    const v_637 = Math.floor((p_235 - this.min[2]) / this.cell)
    const v_638 = this.dims[2]
    if (v_637 < 0) {
      return 0
    }
    if (v_637 >= v_638) {
      return v_638 - 1
    }
    return v_637
  }
  inBounds(p_236: number, p_237: number, p_238: number, p_239 = 0) {
    return (
      p_236 > this.min[0] - p_239 &&
      p_236 < this.max[0] + p_239 &&
      p_237 > this.min[1] - p_239 &&
      p_237 < this.max[1] + p_239 &&
      p_238 > this.min[2] - p_239 &&
      p_238 < this.max[2] + p_239
    )
  }
  closest(p_240: number, p_241: number, p_242: number, p_243 = 0.02) {
    if (!this.inBounds(p_240, p_241, p_242, p_243)) {
      return null
    }
    const v_639 = ++this.query
    const v_640 = this.dims[0]
    const v_641 = this.dims[1]
    const v_642 = this._cx(p_240 - p_243)
    const v_643 = this._cx(p_240 + p_243)
    const v_644 = this._cy(p_241 - p_243)
    const v_645 = this._cy(p_241 + p_243)
    const v_646 = this._cz(p_242 - p_243)
    const v_647 = this._cz(p_242 + p_243)
    let v_648 = p_243 * p_243
    let v_649 = -1
    let v_650 = 0
    let v_651 = 0
    let v_652 = 0
    const v_653 = this.pos
    const v_654 = this.idx
    for (let v_655 = v_646; v_655 <= v_647; v_655++) {
      for (let v_656 = v_644; v_656 <= v_645; v_656++) {
        for (let v_657 = v_642; v_657 <= v_643; v_657++) {
          const v_658 = v_657 + v_640 * (v_656 + v_641 * v_655)
          for (let v_659 = this.cellStart[v_658], v_660 = this.cellStart[v_658 + 1]; v_659 < v_660; v_659++) {
            const v_661 = this.cellTris[v_659]
            if (this.mark[v_661] === v_639) {
              continue
            }
            this.mark[v_661] = v_639
            const v_662 = v_661 * 4
            const v_663 = p_240 - this.triC[v_662]
            const v_664 = p_241 - this.triC[v_662 + 1]
            const v_665 = p_242 - this.triC[v_662 + 2]
            const v_666 = this.triC[v_662 + 3]
            const v_667 = Math.sqrt(v_648) + v_666
            if (v_663 * v_663 + v_664 * v_664 + v_665 * v_665 > v_667 * v_667) {
              continue
            }
            const v_668 = v_654[v_661 * 3] * 3
            const v_669 = v_654[v_661 * 3 + 1] * 3
            const v_670 = v_654[v_661 * 3 + 2] * 3
            raycastCustomCollisionMesh(
              p_240,
              p_241,
              p_242,
              v_653[v_668],
              v_653[v_668 + 1],
              v_653[v_668 + 2],
              v_653[v_669],
              v_653[v_669 + 1],
              v_653[v_669 + 2],
              v_653[v_670],
              v_653[v_670 + 1],
              v_653[v_670 + 2],
              BOUNDING_BOX_SCRATCH_BUF,
            )
            const v_671 = BOUNDING_BOX_SCRATCH_BUF[3]
            const v_672 = BOUNDING_BOX_SCRATCH_BUF[4]
            const v_673 = BOUNDING_BOX_SCRATCH_BUF[5]
            const v_674 = (p_240 - v_671) ** 2 + (p_241 - v_672) ** 2 + (p_242 - v_673) ** 2
            if (v_674 < v_648) {
              v_648 = v_674
              v_649 = v_661
              v_650 = BOUNDING_BOX_SCRATCH_BUF[0]
              v_651 = BOUNDING_BOX_SCRATCH_BUF[1]
              v_652 = BOUNDING_BOX_SCRATCH_BUF[2]
            }
          }
        }
      }
    }
    if (v_649 < 0) {
      return null
    }
    return this._fill(v_649, v_650, v_651, v_652, p_240, p_241, p_242)
  }
  _fill(p_244: number, p_245: number, p_246: number, p_247: number, p_248: number, p_249: number, p_250: number) {
    const v_675 = this.pos
    const v_676 = this.nrm
    const v_677 = this.uv
    const v_678 = this.idx
    const v_679 = v_678[p_244 * 3]
    const v_680 = v_678[p_244 * 3 + 1]
    const v_681 = v_678[p_244 * 3 + 2]
    const v_682 = this.hit
    v_682.x = p_245 * v_675[v_679 * 3] + p_246 * v_675[v_680 * 3] + p_247 * v_675[v_681 * 3]
    v_682.y = p_245 * v_675[v_679 * 3 + 1] + p_246 * v_675[v_680 * 3 + 1] + p_247 * v_675[v_681 * 3 + 1]
    v_682.z = p_245 * v_675[v_679 * 3 + 2] + p_246 * v_675[v_680 * 3 + 2] + p_247 * v_675[v_681 * 3 + 2]
    const v_683 = p_245 * v_676[v_679 * 3] + p_246 * v_676[v_680 * 3] + p_247 * v_676[v_681 * 3]
    const v_684 = p_245 * v_676[v_679 * 3 + 1] + p_246 * v_676[v_680 * 3 + 1] + p_247 * v_676[v_681 * 3 + 1]
    const v_685 = p_245 * v_676[v_679 * 3 + 2] + p_246 * v_676[v_680 * 3 + 2] + p_247 * v_676[v_681 * 3 + 2]
    const v_686 = Math.hypot(v_683, v_684, v_685) || 1
    v_682.nx = v_683 / v_686
    v_682.ny = v_684 / v_686
    v_682.nz = v_685 / v_686
    v_682.u = p_245 * v_677[v_679 * 2] + p_246 * v_677[v_680 * 2] + p_247 * v_677[v_681 * 2]
    v_682.v = p_245 * v_677[v_679 * 2 + 1] + p_246 * v_677[v_680 * 2 + 1] + p_247 * v_677[v_681 * 2 + 1]
    v_682.tri = p_244
    v_682.leg = p_244 < this.legTris ? 0 : 1
    v_682.ry = this.ry ? p_245 * this.ry[v_679] + p_246 * this.ry[v_680] + p_247 * this.ry[v_681] : v_682.y
    const v_687 = p_248 - v_682.x
    const v_688 = p_249 - v_682.y
    const v_689 = p_250 - v_682.z
    v_682.dist = Math.hypot(v_687, v_688, v_689)
    v_682.side = v_687 * v_682.nx + v_688 * v_682.ny + v_689 * v_682.nz >= 0 ? 1 : -1
    return v_682
  }
  raycast(
    p_251: number,
    p_252: number,
    p_253: number,
    p_254: number,
    p_255: number,
    p_256: number,
    p_257 = 10,
    p_258 = -1,
  ) {
    let v_690 = 0
    let v_691 = p_257
    const v_692 = [p_251, p_252, p_253]
    const v_693 = [p_254, p_255, p_256]
    for (let v_705 = 0; v_705 < 3; v_705++) {
      if (Math.abs(v_693[v_705]) < 1e-9) {
        if (v_692[v_705] < this.min[v_705] || v_692[v_705] > this.max[v_705]) {
          return null
        }
        continue
      }
      let v_706 = (this.min[v_705] - v_692[v_705]) / v_693[v_705]
      let v_707 = (this.max[v_705] - v_692[v_705]) / v_693[v_705]
      if (v_706 > v_707) {
        ;[v_706, v_707] = [v_707, v_706]
      }
      v_690 = Math.max(v_690, v_706)
      v_691 = Math.min(v_691, v_707)
      if (v_690 > v_691) {
        return null
      }
    }
    const v_694 = ++this.query
    const v_695 = this.cell * 0.45
    const v_696 = this.pos
    const v_697 = this.idx
    const v_698 = this.legTris
    let v_699 = Number.POSITIVE_INFINITY
    let v_700 = -1
    let v_701 = 0
    let v_702 = 0
    let v_703 = -1
    for (let v_708 = v_690; v_708 <= v_691 + v_695 && !(v_708 > v_699 + this.cell); v_708 += v_695) {
      const v_709 =
        this._cx(p_251 + p_254 * v_708) +
        this.dims[0] * (this._cy(p_252 + p_255 * v_708) + this.dims[1] * this._cz(p_253 + p_256 * v_708))
      if (v_709 !== v_703) {
        v_703 = v_709
        for (let v_710 = this.cellStart[v_709], v_711 = this.cellStart[v_709 + 1]; v_710 < v_711; v_710++) {
          const v_712 = this.cellTris[v_710]
          if (this.mark[v_712] === v_694) {
            continue
          }
          this.mark[v_712] = v_694
          if (p_258 >= 0 && (v_712 < v_698 ? 0 : 1) === p_258) {
            continue
          }
          const v_713 = v_697[v_712 * 3] * 3
          const v_714 = v_697[v_712 * 3 + 1] * 3
          const v_715 = v_697[v_712 * 3 + 2] * 3
          const v_716 = v_696[v_714] - v_696[v_713]
          const v_717 = v_696[v_714 + 1] - v_696[v_713 + 1]
          const v_718 = v_696[v_714 + 2] - v_696[v_713 + 2]
          const v_719 = v_696[v_715] - v_696[v_713]
          const v_720 = v_696[v_715 + 1] - v_696[v_713 + 1]
          const v_721 = v_696[v_715 + 2] - v_696[v_713 + 2]
          const v_722 = p_255 * v_721 - p_256 * v_720
          const v_723 = p_256 * v_719 - p_254 * v_721
          const v_724 = p_254 * v_720 - p_255 * v_719
          const v_725 = v_716 * v_722 + v_717 * v_723 + v_718 * v_724
          if (Math.abs(v_725) < 1e-12) {
            continue
          }
          const v_726 = 1 / v_725
          const v_727 = p_251 - v_696[v_713]
          const v_728 = p_252 - v_696[v_713 + 1]
          const v_729 = p_253 - v_696[v_713 + 2]
          const v_730 = (v_727 * v_722 + v_728 * v_723 + v_729 * v_724) * v_726
          if (v_730 < 0 || v_730 > 1) {
            continue
          }
          const v_731 = v_728 * v_718 - v_729 * v_717
          const v_732 = v_729 * v_716 - v_727 * v_718
          const v_733 = v_727 * v_717 - v_728 * v_716
          const v_734 = (p_254 * v_731 + p_255 * v_732 + p_256 * v_733) * v_726
          if (v_734 < 0 || v_730 + v_734 > 1) {
            continue
          }
          const v_735 = (v_719 * v_731 + v_720 * v_732 + v_721 * v_733) * v_726
          if (v_735 > 0.00001 && v_735 < v_699) {
            v_699 = v_735
            v_700 = v_712
            v_701 = v_730
            v_702 = v_734
          }
        }
      }
    }
    if (v_700 < 0) {
      return null
    }
    const v_704 = this._fill(
      v_700,
      1 - v_701 - v_702,
      v_701,
      v_702,
      p_251 + p_254 * v_699,
      p_252 + p_255 * v_699,
      p_253 + p_256 * v_699,
    )
    v_704.t = v_699
    return v_704
  }
  uvRects(p_259: number, p_260: number, p_261: number, p_262: number, p_263: [number, number, number, number][]) {
    p_263.length = 0
    if (!this.inBounds(p_259, p_260, p_261, p_262)) {
      return p_263
    }
    const v_736 = ++this.query
    const v_737 = new Map<number, [number, number, number, number]>()
    const v_738 = this._cx(p_259 - p_262)
    const v_739 = this._cx(p_259 + p_262)
    const v_740 = this._cy(p_260 - p_262)
    const v_741 = this._cy(p_260 + p_262)
    const v_742 = this._cz(p_261 - p_262)
    const v_743 = this._cz(p_261 + p_262)
    for (let v_744 = v_742; v_744 <= v_743; v_744++) {
      for (let v_745 = v_740; v_745 <= v_741; v_745++) {
        for (let v_746 = v_738; v_746 <= v_739; v_746++) {
          const v_747 = v_746 + this.dims[0] * (v_745 + this.dims[1] * v_744)
          for (let v_748 = this.cellStart[v_747], v_749 = this.cellStart[v_747 + 1]; v_748 < v_749; v_748++) {
            const v_750 = this.cellTris[v_748]
            if (this.mark[v_750] === v_736) {
              continue
            }
            this.mark[v_750] = v_736
            const v_751 = v_750 * 4
            if (
              Math.hypot(p_259 - this.triC[v_751], p_260 - this.triC[v_751 + 1], p_261 - this.triC[v_751 + 2]) >
              p_262 + this.triC[v_751 + 3]
            ) {
              continue
            }
            const v_752 = this.triIsland[v_750]
            let v_753 = v_737.get(v_752)
            if (!v_753) {
              v_753 = [
                Number.POSITIVE_INFINITY,
                Number.POSITIVE_INFINITY,
                Number.NEGATIVE_INFINITY,
                Number.NEGATIVE_INFINITY,
              ]

              v_737.set(v_752, v_753)
            }
            v_753[0] = Math.min(v_753[0], this.triUV[v_751])
            v_753[1] = Math.min(v_753[1], this.triUV[v_751 + 1])
            v_753[2] = Math.max(v_753[2], this.triUV[v_751 + 2])
            v_753[3] = Math.max(v_753[3], this.triUV[v_751 + 3])
          }
        }
      }
    }
    for (const v_754 of v_737.values()) {
      p_263.push(v_754)
    }
    return p_263
  }
}
const BOUNDING_BOX_SCRATCH_BUF = new Float64Array(6)
function raycastCustomCollisionMesh(
  p_264: number,
  p_265: number,
  p_266: number,
  p_267: number,
  p_268: number,
  p_269: number,
  p_270: number,
  p_271: number,
  p_272: number,
  p_273: number,
  p_274: number,
  p_275: number,
  p_276: Float64Array,
) {
  const v_755 = p_270 - p_267
  const v_756 = p_271 - p_268
  const v_757 = p_272 - p_269
  const v_758 = p_273 - p_267
  const v_759 = p_274 - p_268
  const v_760 = p_275 - p_269
  const v_761 = p_264 - p_267
  const v_762 = p_265 - p_268
  const v_763 = p_266 - p_269
  const v_764 = v_755 * v_761 + v_756 * v_762 + v_757 * v_763
  const v_765 = v_758 * v_761 + v_759 * v_762 + v_760 * v_763
  const v_766 = (p_277: number, p_278: number, p_279: number) => {
    p_276[0] = p_277
    p_276[1] = p_278
    p_276[2] = p_279
    p_276[3] = p_277 * p_267 + p_278 * p_270 + p_279 * p_273
    p_276[4] = p_277 * p_268 + p_278 * p_271 + p_279 * p_274
    p_276[5] = p_277 * p_269 + p_278 * p_272 + p_279 * p_275
  }
  if (v_764 <= 0 && v_765 <= 0) {
    return v_766(1, 0, 0)
  }
  const v_767 = p_264 - p_270
  const v_768 = p_265 - p_271
  const v_769 = p_266 - p_272
  const v_770 = v_755 * v_767 + v_756 * v_768 + v_757 * v_769
  const v_771 = v_758 * v_767 + v_759 * v_768 + v_760 * v_769
  if (v_770 >= 0 && v_771 <= v_770) {
    return v_766(0, 1, 0)
  }
  const v_772 = v_764 * v_771 - v_770 * v_765
  if (v_772 <= 0 && v_764 >= 0 && v_770 <= 0) {
    const v_783 = v_764 / (v_764 - v_770)
    return v_766(1 - v_783, v_783, 0)
  }
  const v_773 = p_264 - p_273
  const v_774 = p_265 - p_274
  const v_775 = p_266 - p_275
  const v_776 = v_755 * v_773 + v_756 * v_774 + v_757 * v_775
  const v_777 = v_758 * v_773 + v_759 * v_774 + v_760 * v_775
  if (v_777 >= 0 && v_776 <= v_777) {
    return v_766(0, 0, 1)
  }
  const v_778 = v_776 * v_765 - v_764 * v_777
  if (v_778 <= 0 && v_765 >= 0 && v_777 <= 0) {
    const v_784 = v_765 / (v_765 - v_777)
    return v_766(1 - v_784, 0, v_784)
  }
  const v_779 = v_770 * v_777 - v_776 * v_771
  if (v_779 <= 0 && v_771 - v_770 >= 0 && v_776 - v_777 >= 0) {
    const v_785 = (v_771 - v_770) / (v_771 - v_770 + (v_776 - v_777))
    return v_766(0, 1 - v_785, v_785)
  }
  const v_780 = 1 / (v_779 + v_778 + v_772)
  const v_781 = v_778 * v_780
  const v_782 = v_772 * v_780
  return v_766(1 - v_781 - v_782, v_781, v_782)
}

export interface BodyRestData {
  pos: Float32Array
  nrm: Float32Array
  uv: Float32Array | null
  idx: Uint32Array
}

export interface BodyLookManager {
  setLegPose: (leg: number, pose: PoseMatrixResult, matrix: ArrayLike<number>) => void
  setCastPoints: (points: [number, number, number][]) => void
  setLegOpacity: (leg: number, opacity: number) => void
  [key: string]: unknown
}

class BodyPosingController {
  rest: BodyRestData
  look: BodyLookManager
  n: number
  floorY: number
  foot: number[]
  poses: Record<string, { legs: PoseLegData[]; solo?: boolean; [key: string]: unknown }>
  pos: Float32Array
  nrm: Float32Array
  legTris: number
  name: string
  spec: PoseLegData[]
  from: PoseLegData[]
  to: PoseLegData[]
  t: number
  solo: boolean
  shown: [number, number]
  presence: [number, number]
  away: [number, number]
  awayNow: [number, number]
  legs: {
    p: PoseMatrixResult | null
    lift: number
    m: Float64Array
    axis: [number, number, number][]
  }[]
  footprint: {
    x: number
    z: number
    w: number
    d: number
  }
  front: number
  moving: boolean
  _settled: ({ spec: PoseLegData; p: PoseMatrixResult; lift: number } | null)[]
  surface: CollisionMeshGeometry

  constructor(p_281: BodyRestData, p_282: BodyLookManager) {
    this.rest = p_281
    this.look = p_282
    this.n = p_281.pos.length / 3
    const v_786 = this.n
    const v_787 = p_281.idx.length / 3
    this.floorY = Number.POSITIVE_INFINITY
    for (let v_794 = 1; v_794 < p_281.pos.length; v_794 += 3) {
      this.floorY = Math.min(this.floorY, p_281.pos[v_794])
    }
    this.foot = []
    for (let v_795 = 0; v_795 < v_786; v_795++) {
      if (p_281.pos[v_795 * 3 + 1] < 0.14) {
        this.foot.push(v_795)
      }
    }
    this.poses = {}
    for (const [v_796, v_797] of Object.entries(POSE_PRESETS_CONFIG)) {
      this.poses[v_796] = {
        ...v_797,
        legs: skinCollisionSpheres(
          v_797.legs.map((p_283: PoseLegData) => ({
            ...p_283,
          })),
          p_281.pos,
          this.foot,
          this.floorY,
        ),
      }
    }
    const v_788 = new Float32Array(v_786 * 6)
    const v_789 = new Float32Array(v_786 * 6)
    const v_790 = new Float32Array(v_786 * 4)
    const v_791 = new Float32Array(v_786 * 2)
    const v_792 = new Uint32Array(v_787 * 6)
    const uvData = p_281.uv
    for (let v_798 = 0; v_798 < v_786; v_798++) {
      if (uvData) {
        v_790[v_798 * 2] = uvData[v_798 * 2] * 0.5
        v_790[v_798 * 2 + 1] = uvData[v_798 * 2 + 1]
        v_790[(v_786 + v_798) * 2] = uvData[v_798 * 2] * 0.5 + 0.5
        v_790[(v_786 + v_798) * 2 + 1] = uvData[v_798 * 2 + 1]
      }
      const waterHeight = calculateWaterSurfaceHeight(
        p_281.pos[v_798 * 3],
        p_281.pos[v_798 * 3 + 1],
        p_281.pos[v_798 * 3 + 2],
      )
      v_791[v_798] = waterHeight
      v_791[v_786 + v_798] = waterHeight
    }
    v_792.set(p_281.idx)
    for (let v_799 = 0; v_799 < p_281.idx.length; v_799++) {
      v_792[p_281.idx.length + v_799] = p_281.idx[v_799] + v_786
    }
    this.pos = v_788
    this.nrm = v_789
    this.legTris = v_787
    this.name = DEFAULT_POSE_NAME
    const v_793 = this.poses[this.name]
    this.spec = v_793.legs.map((p_284: PoseLegData) => ({
      ...p_284,
    }))
    this.from = this.spec.map((p_285: PoseLegData) => ({
      ...p_285,
    }))
    this.to = this.spec.map((p_286: PoseLegData) => ({
      ...p_286,
    }))
    this.t = 1
    this.solo = !!v_793.solo
    this.shown = [1, this.solo ? 0 : 1]
    this.presence = [...this.shown]
    this.away = [0, 0]
    this.awayNow = [0, 0]
    this.legs = [0, 1].map(() => ({
      p: null as PoseMatrixResult | null,
      lift: 0,
      m: new Float64Array(16),
      axis: CAMERA_TARGET_WAYPOINTS.map(() => [0, 0, 0] as [number, number, number]),
    }))
    this.footprint = {
      x: 0,
      z: 0.04,
      w: 0.3,
      d: 0.3,
    }
    this.front = 0.21
    this.moving = false
    this._settled = [null, null]
    this._place()
    this._collide(this.spec)
    this.surface = new CollisionMeshGeometry({
      pos: v_788,
      nrm: v_789,
      uv: v_790,
      idx: v_792,
      ry: v_791,
      legTris: v_787,
    })
    this.surface.rebuild(this.solo ? v_787 : v_787 * 2)
  }
  _place() {
    for (let v_800 = 0; v_800 < 2; v_800++) {
      const v_801 = this.legs[v_800]
      const v_802 = computePoseMatrices(this.spec[v_800])
      v_801.p = v_802
      const v_803 = v_800 === 0 ? 1 : -1
      v_801.lift = transformSkinVertex(this.rest.pos, this.foot, v_802, this.floorY)
      computeJointRestOffsets(v_802, v_803, v_801.lift, v_801.m)
      this.look.setLegPose(v_800, v_802, v_801.m)
      for (let p_288 = 0; p_288 < CAMERA_TARGET_WAYPOINTS.length; p_288++) {
        const p_287 = CAMERA_TARGET_WAYPOINTS[p_288]
        updateSkinnedNormals(v_802, v_803, v_801.lift, p_287[0], p_287[1], p_287[2], v_801.axis[p_288])
      }
    }
    this.look.setCastPoints(this.legs[0].axis.concat(this.legs[1].axis))
    this._fade()
  }
  _fade() {
    for (let v_804 = 0; v_804 < 2; v_804++) {
      this.look.setLegOpacity(v_804, this.presence[v_804] * (1 - (1 - CAMERA_DEFAULT_Z) * this.awayNow[v_804]))
    }
  }
  _collide(p_289: PoseLegData[]) {
    const v_805 = this.pos
    const v_806 = this.n
    const v_807 = this.solo
    let v_808 = Number.POSITIVE_INFINITY
    let v_809 = Number.NEGATIVE_INFINITY
    let v_810 = Number.POSITIVE_INFINITY
    let v_811 = Number.NEGATIVE_INFINITY
    for (let v_813 = 0; v_813 < 2; v_813++) {
      const v_814 = computePoseMatrices(p_289[v_813])
      const v_815 = transformSkinVertex(this.rest.pos, this.foot, v_814, this.floorY)
      skinAndDeformGeometry(
        this.rest.pos,
        this.rest.nrm,
        v_814,
        v_813 === 0 ? 1 : -1,
        v_815,
        v_805,
        this.nrm,
        v_813 * v_806,
      )
      if (v_813 !== 1 || !v_807) {
        for (let v_816 = v_813 * v_806, v_817 = v_816 + v_806; v_816 < v_817; v_816++) {
          const v_818 = v_805[v_816 * 3]
          const v_819 = v_805[v_816 * 3 + 2]
          if (v_818 < v_808) {
            v_808 = v_818
          }
          if (v_818 > v_809) {
            v_809 = v_818
          }
          if (v_819 < v_810) {
            v_810 = v_819
          }
          if (v_819 > v_811) {
            v_811 = v_819
          }
        }
      }
    }
    this.front = v_811
    const v_812 = this.footprint
    if (v_807) {
      v_812.x = 0
      v_812.z = 0.04
      v_812.w = 0.3
      v_812.d = 0.3
    } else {
      v_812.x = (v_808 + v_809) / 2
      v_812.z = (v_810 + v_811) / 2
      v_812.w = Math.max(0.3, v_809 - v_808 + 0.1)
      v_812.d = Math.max(0.3, v_811 - v_810 + 0.06)
    }
  }
  setPose(p_290: string, { instant: p_291 = false } = {}) {
    const v_820 = this.poses[p_290]
    if (!v_820 || p_290 === this.name) {
      return false
    }
    const v_821 = this.solo
    this.name = p_290
    this.solo = !!v_820.solo
    this.from = this.spec.map((p_292: PoseLegData) => ({
      ...p_292,
    }))
    this.to = v_820.legs.map((p_293: PoseLegData) => ({
      ...p_293,
    }))
    if (v_821 && !this.solo) {
      this.from[1] = {
        ...this.to[1],
      }
      this.spec[1] = {
        ...this.to[1],
      }
    }
    if (this.solo) {
      this.to[1] = {
        ...this.spec[1],
      }
    }
    this.shown = [1, this.solo ? 0 : 1]
    this.t = p_291 ? 1 : 0
    if (p_291) {
      this.spec = this.to.map((p_294: PoseLegData) => ({
        ...p_294,
      }))
      this.presence = [...this.shown]
      this.awayNow = [...this.away]
      this._place()
    }
    this._collide(this.to)
    this.surface.rebuild(this.solo ? this.legTris : this.legTris * 2)
    this.moving = !p_291
    return true
  }
  setAway(p_295: number, p_296: number) {
    this.away[p_295] = p_296
  }
  get awayLeg() {
    if (this.awayNow[0] > 0.5) {
      return 0
    }
    if (this.awayNow[1] > 0.5) {
      return 1
    }
    return -1
  }
  update(p_297: number) {
    let v_822 = false
    let v_823 = false
    if (this.t < 1) {
      this.t = Math.min(1, this.t + p_297 / POSE_TRANSITION_DURATION)
      const v_826 = easeOutCubic(this.t)
      for (let v_827 = 0; v_827 < 2; v_827++) {
        evaluateJointTransforms(this.from[v_827], this.to[v_827], v_826, this.spec[v_827])
      }
      v_822 = true
    }
    const v_824 = (p_298: number, p_299: number, p_300: number) => {
      const v_828 = p_299 - p_298
      const v_829 = p_297 / p_300
      if (Math.abs(v_828) <= v_829) {
        return p_299
      }
      return p_298 + Math.sign(v_828) * v_829
    }
    for (let v_830 = 0; v_830 < 2; v_830++) {
      if (this.presence[v_830] !== this.shown[v_830]) {
        this.presence[v_830] = v_824(this.presence[v_830], this.shown[v_830], CAMERA_DEFAULT_Y)
        v_822 = true
      }
      if (this.awayNow[v_830] !== this.away[v_830]) {
        this.awayNow[v_830] = v_824(this.awayNow[v_830], this.away[v_830], 0.28)
        v_823 = true
      }
    }
    if (v_822) {
      this._place()
    } else if (v_823) {
      this._fade()
    }
    const v_825 = this.moving && !v_822
    this.moving = v_822
    if (v_822) {
      return 'moving'
    }
    if (v_825) {
      return 'settled'
    }
    if (v_823) {
      return 'fading'
    }
    return null
  }
  point(p_301: number, p_302: number, p_303: number, p_304: number, p_305: number[] = [0, 0, 0]) {
    let v_831 = this._settled[p_301]
    if (!v_831 || v_831.spec !== this.to[p_301]) {
      const v_832 = computePoseMatrices(this.to[p_301])
      v_831 = this._settled[p_301] = {
        spec: this.to[p_301],
        p: v_832,
        lift: transformSkinVertex(this.rest.pos, this.foot, v_832, this.floorY),
      }
    }
    return updateSkinnedNormals(v_831.p, p_301 === 0 ? 1 : -1, v_831.lift, p_302, p_303, p_304, p_305)
  }
  distanceToLeg(p_306: number, p_307: number, p_308: number, p_309: number) {
    const v_833 = this.legs[p_306].axis
    let v_834 = Number.POSITIVE_INFINITY
    for (let v_835 = 0; v_835 + 1 < v_833.length; v_835++) {
      const v_836 = v_833[v_835]
      const v_837 = v_833[v_835 + 1]
      const v_838 = v_837[0] - v_836[0]
      const v_839 = v_837[1] - v_836[1]
      const v_840 = v_837[2] - v_836[2]
      const v_841 = Math.min(
        1,
        Math.max(
          0,
          ((p_307 - v_836[0]) * v_838 + (p_308 - v_836[1]) * v_839 + (p_309 - v_836[2]) * v_840) /
            (v_838 * v_838 + v_839 * v_839 + v_840 * v_840),
        ),
      )
      v_834 = Math.min(
        v_834,
        Math.hypot(
          p_307 - v_836[0] - v_838 * v_841,
          p_308 - v_836[1] - v_839 * v_841,
          p_309 - v_836[2] - v_840 * v_841,
        ),
      )
    }
    return v_834
  }
  get visibleLegs() {
    if (this.solo) {
      return [0]
    }
    return [0, 1]
  }
}

export {
  applyBoneWeights,
  BOUNDING_BOX_SCRATCH_BUF,
  BodyPosingController,
  CollisionMeshGeometry,
  CURRENT_POSE_MATRICES,
  computeJointRestOffsets,
  computePoseMatrices,
  createRotXMatrix3,
  createRotYMatrix3,
  createRotZMatrix3,
  DEG_TO_RAD,
  evaluateJointTransforms,
  formatFloat4,
  formatVec3GLSL,
  GLSL_COMMON_SKINNING,
  lerpPoseMatrices,
  multiplyMatrix3,
  POSE_CHANNEL_NAMES,
  raycastCustomCollisionMesh,
  skinAndDeformGeometry,
  skinCollisionSpheres,
  slerpQuaternions,
  solveInverseKinematics,
  TARGET_POSE_MATRICES,
  THREE,
  transformSkinVertex,
  updateSkinnedNormals,
}
