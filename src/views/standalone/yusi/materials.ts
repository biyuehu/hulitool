// 雨丝 Wet Denier Lab — 材质管线与缩略图渲染器 (Material Pipeline & Look Manager)
import * as THREE from 'three'
import {
  BACKDROP_COLORS_CONFIG,
  type BackdropColorItem,
  createDefaultNoiseTexture,
  DEFAULT_OUTFIT_CONFIG,
  generateOutfitThumbnailCanvas,
  resolveBackdropGlowColor,
  SCENE_PRESETS_CONFIG,
} from './constants'
import type { LegGeometryData } from './geometry'
import {
  createThreeColor,
  GLSL_BLUR_FRAG,
  GLSL_COMMON_VERTEX,
  GLSL_DEPTH_PEEL_FRAG,
  GLSL_FLOOR_FRAG,
  GLSL_FLOOR_VERT,
  GLSL_LIGHTING_FRAG,
  GLSL_MIRROR_QUAD_FRAG,
  GLSL_MIRROR_QUAD_VERT,
  GLSL_POST_COMPOSITE_FRAG,
  GLSL_SCREEN_QUAD_VERT,
  GLSL_SILHOUETTE_VERT,
  GLSL_SKIN_FRAG,
  GLSL_SKIN_VERT,
  GLSL_STOCKING_FRAG,
  GLSL_STOCKING_VERT,
  GLSL_WETMAP_SEED_FRAG,
  GLSL_WETMAP_SEED_VERT,
  GLSL_WHITE_FRAG,
  updateSceneLightingUniforms,
} from './shaders'

function createShaderMaterialInstance(p_169: THREE.WebGLRenderer) {
  const v_418 = document.createElement('canvas')
  v_418.width = v_418.height = 512
  const v_419 = v_418.getContext('2d') as CanvasRenderingContext2D
  v_419.fillStyle = '#000'
  v_419.fillRect(0, 0, 512, 512)
  v_419.fillStyle = '#fff'
  const v_420 = (p_170: number, p_171: number, p_172: (size: number) => void) => {
    v_419.save()
    v_419.translate(p_170 * 256 + 128, (1 - p_171) * 256 + 128)
    p_172(128)
    v_419.restore()
  }
  v_420(0, 0, (p_173: number) => {
    v_419.beginPath()
    v_419.moveTo(0, p_173 * 0.78)
    v_419.bezierCurveTo(-p_173 * 1.25, -p_173 * 0.05, -p_173 * 0.62, -p_173 * 0.95, 0, -p_173 * 0.32)
    v_419.bezierCurveTo(p_173 * 0.62, -p_173 * 0.95, p_173 * 1.25, -p_173 * 0.05, 0, p_173 * 0.78)
    v_419.fill()
  })
  v_420(1, 0, (p_174: number) => {
    v_419.beginPath()
    for (let v_422 = 0; v_422 < 10; v_422++) {
      const v_423 = -Math.PI / 2 + (v_422 * Math.PI) / 5
      const v_424 = v_422 % 2 ? p_174 * 0.38 : p_174 * 0.9
      v_419.lineTo(Math.cos(v_423) * v_424, Math.sin(v_423) * v_424)
    }
    v_419.closePath()
    v_419.fill()
  })
  v_420(0, 1, (p_175: number) => {
    v_419.beginPath()
    v_419.ellipse(0, p_175 * 0.3, p_175 * 0.5, p_175 * 0.4, 0, 0, 7)
    v_419.fill()
    for (const [v_425, v_426, v_427] of [
      [-0.56, -0.12, -0.4],
      [-0.2, -0.5, -0.12],
      [0.2, -0.5, 0.12],
      [0.56, -0.12, 0.4],
    ]) {
      v_419.beginPath()
      v_419.ellipse(v_425 * p_175, v_426 * p_175, p_175 * 0.17, p_175 * 0.24, v_427, 0, 7)
      v_419.fill()
    }
  })
  v_420(1, 1, (p_176: number) => {
    v_419.font = `700 ${Math.round(p_176 * 0.82)}px "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif`
    v_419.textAlign = 'center'
    v_419.textBaseline = 'middle'
    v_419.fillText('雨丝', 0, p_176 * 0.04)
  })
  const v_421 = new THREE.CanvasTexture(v_418)
  v_421.minFilter = THREE.LinearMipmapLinearFilter
  v_421.magFilter = THREE.LinearFilter
  v_421.anisotropy = Math.min(4, p_169.capabilities.getMaxAnisotropy())
  v_421.colorSpace = THREE.NoColorSpace
  return v_421
}
function updateMaterialUniforms(p_177: THREE.WebGLRenderer) {
  const v_428 = document.createElement('canvas')
  v_428.width = 1024
  v_428.height = 128
  const v_429 = v_428.getContext('2d') as CanvasRenderingContext2D
  v_429.fillStyle = '#fff'
  v_429.textAlign = 'center'
  v_429.textBaseline = 'middle'
  v_429.font = '300 50px "Helvetica Neue", "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif'
  if ('letterSpacing' in v_429) {
    v_429.letterSpacing = '12px'
  }
  v_429.fillText('雨丝  ·  WET DENIER LAB', 512, 66)
  const v_430 = new THREE.CanvasTexture(v_428)
  v_430.minFilter = THREE.LinearMipmapLinearFilter
  v_430.anisotropy = Math.min(8, p_177.capabilities.getMaxAnisotropy())
  v_430.colorSpace = THREE.NoColorSpace
  return v_430
}
function initLookMaterialManager(p_178: THREE.WebGLRenderer, p_179: LegGeometryData) {
  const v_431 = new THREE.Scene()
  const v_432 = new THREE.Vector2(1, 1)
  const v_433 = updateSceneLightingUniforms(p_178)
  const v_434: THREE.Texture = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1)
  v_434.needsUpdate = true
  const v_435 = {
    Y5: {
      value: createThreeColor('#f6f2f6'),
    },
    Y3: {
      value: createThreeColor('#e4dce8'),
    },
    Y4: {
      value: createThreeColor('#3a3438'),
    },
    Y1L: {
      value: v_432,
    },
    Y1p: {
      value: 0,
    },
    Y16: {
      value: 0.001,
    },
    YG: {
      value: 2,
    },
    Y1d: {
      value: 0,
    },
    YD: {
      value: 0,
    },
  }
  const v_436 = {
    YM: {
      value: new THREE.Vector3(-0.5, 0.75, 0.45).normalize(),
    },
    YL: {
      value: createThreeColor('#fffaf4'),
    },
    Y1m: {
      value: new THREE.Vector3(0.75, 0.25, -0.6).normalize(),
    },
    Y1l: {
      value: createThreeColor('#d8e4ff'),
    },
    YB: {
      value: new THREE.Vector3(1, 0.99, 1),
    },
    YA: {
      value: new THREE.Vector3(0.8, 0.76, 0.86),
    },
    Y1k: {
      value: new THREE.Vector3(0, 0, 1),
    },
    Y1j: {
      value: createThreeColor('#000000'),
    },
    Yw: {
      value: new THREE.Vector3(0.55, 0.53, 0.62),
    },
    Yv: {
      value: new THREE.Vector3(1.5, 1.48, 1.55),
    },
    Yr: {
      value: new THREE.Vector3(),
    },
    Ys: {
      value: new THREE.Vector3(0, 1, 0),
    },
    Yt: {
      value: new THREE.Vector3(),
    },
    Yu: {
      value: new THREE.Vector3(0, 1, 0),
    },
    Ye: {
      value: 0,
    },
    Y1K: {
      value: 1,
    },
    Y11: {
      value: 0,
    },
  }
  const v_437 = {
    Y1y: {
      value: createThreeColor('#ffebe3'),
    },
    Y1z: {
      value: createThreeColor('#eec4bc'),
    },
    Y1A: {
      value: createThreeColor('#ffae9f'),
    },
    YP: {
      value: v_433,
    },
    YQ: {
      value: v_433.userData.mean,
    },
    Y13: {
      value: createShaderMaterialInstance(p_178),
    },
    Y1M: {
      value: v_434,
    },
    Y1J: {
      value: 0,
    },
    YT: {
      value: 0.7,
    },
  }
  const v_438 = (p_180: number) =>
    new THREE.ShaderMaterial({
      vertexShader: GLSL_MIRROR_QUAD_VERT,
      fragmentShader: GLSL_MIRROR_QUAD_FRAG,
      uniforms: v_435,
      defines: {
        SCENE: p_180,
      },
      depthTest: false,
      depthWrite: false,
    })
  const v_439 = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), v_438(0))
  v_439.frustumCulled = false
  v_439.renderOrder = -10
  v_431.add(v_439)
  const v_440 = 640
  const v_441 = {
    type: THREE.HalfFloatType,
    depthBuffer: false,
  }
  const v_442 = new THREE.WebGLRenderTarget(v_440, v_440, v_441)
  const v_443 = new THREE.WebGLRenderTarget(v_440, v_440, v_441)
  const v_444 = new THREE.WebGLRenderTarget(v_440, v_440, v_441)
  const v_445 = new THREE.Vector4(-0.65, -0.72, 1.3, 1.3)
  const v_446 = Array.from(
    {
      length: 16,
    },
    () => new THREE.Vector4(0, 0, -10, 0),
  )
  const v_447 = {
    ...v_435,
    Y1s: {
      value: v_442.texture,
    },
    Yg: {
      value: v_443.texture,
    },
    Y1a: {
      value: v_434,
    },
    Y1u: {
      value: v_445,
    },
    Y1c: {
      value: new THREE.Vector4(-0.4, -0.37, 0.8, 0.8),
    },
    YU: {
      value: updateMaterialUniforms(p_178),
    },
    YW: {
      value: new THREE.Vector4(-0.15, 0.27, 0.3, 0.0375),
    },
    YC: {
      value: createThreeColor('#ece4ee'),
    },
    Y1t: {
      value: createThreeColor('#b7a6c4'),
    },
    Y1D: {
      value: new THREE.Vector2(-0.005, 0.05),
    },
    Y1n: {
      value: v_446,
    },
    Y1J: {
      value: 0,
    },
    YD: v_435.YD,
    YZ: {
      value: v_434,
    },
    Y10: {
      value: 0,
    },
    Y1b: {
      value: 1,
    },
    YV: {
      value: new THREE.Vector4(0, 0, 0, 0.5),
    },
  }
  const v_448 = (p_181: number) =>
    new THREE.ShaderMaterial({
      vertexShader: GLSL_FLOOR_VERT,
      fragmentShader: GLSL_FLOOR_FRAG,
      uniforms: v_447,
      defines: {
        SCENE: p_181,
      },
    })
  const v_449 = new THREE.Mesh(new THREE.CircleGeometry(1.6, 96), v_448(0))
  v_449.rotation.x = -Math.PI / 2
  v_449.renderOrder = -5
  v_431.add(v_449)
  const v_450 = new THREE.Scene()
  const v_451 = {
    YS: {
      value: new THREE.Vector3(),
    },
    Yh: {
      value: 0,
    },
  }
  const v_452 = matchMedia('(pointer: coarse)').matches ? 640 : 1024
  const v_453 = {
    Yc: {
      value: new THREE.Matrix4(),
    },
    Yd: {
      value: 1 / v_452,
    },
  }
  const v_454 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 6)
  const v_455 = [0, 1].map(() => {
    const v_494 = new THREE.DepthTexture(v_452, v_452)
    v_494.compareFunction = THREE.LessEqualCompare
    v_494.minFilter = v_494.magFilter = THREE.LinearFilter
    return new THREE.WebGLRenderTarget(v_452, v_452, {
      depthTexture: v_494,
    })
  })
  const v_456 = {
    value: createThreeColor('#a06a66'),
  }
  const v_457 = {
    value: 1.6,
  }
  const v_458 = new THREE.Scene()
  const v_459 = new THREE.Matrix4().makeScale(1, -1, 1)
  const v_460 = new THREE.WebGLRenderTarget(4, 4, {
    type: THREE.HalfFloatType,
  })
  ;(v_447.YZ as { value: THREE.Texture }).value = v_460.texture
  const v_461 = {
    transparent: true,
  }
  const v_462 = createDefaultNoiseTexture()
  function fn_2(p_182: number) {
    const v_495 = {
      Y1i: {
        value: new THREE.Matrix3(),
      },
      Y1f: {
        value: new THREE.Matrix3(),
      },
      Y1g: {
        value: new THREE.Matrix3(),
      },
      Y1h: {
        value: 0,
      },
    }
    const v_496 = generateOutfitThumbnailCanvas(DEFAULT_OUTFIT_CONFIG)
    const v_497 = {
      Yp: {
        value: createThreeColor(v_496.dye),
      },
      Yq: {
        value: createThreeColor(v_496.dye2),
      },
      Y1v: {
        value: createThreeColor(v_496.sheen),
      },
      Y1F: {
        value: v_496.stripe,
      },
      Y1r: {
        value: new THREE.Vector3(v_496.shade[0], v_496.shade[1], v_496.shade[2]),
      },
      Y1I: {
        value: v_496.through,
      },
      Y1w: {
        value: v_496.sheenAmt,
      },
      Yk: {
        value: v_496.denier,
      },
      Y15: {
        value: v_496.pattern,
      },
      YI: {
        value: v_496.gloss,
      },
      Yj: {
        value: v_496.cuffY,
      },
      YJ: {
        value: v_496.hasCuff,
      },
      Y9: {
        value: 1,
      },
      Yi: {
        value: v_496.cuff,
      },
      Y2: {
        value: v_496.band,
      },
      YH: {
        value: v_496.garter,
      },
      Y19: {
        value: v_496.print,
      },
      YZ: {
        value: p_182 === 0 ? 1 : -1,
      },
      YX: {
        value: new THREE.Vector4(v_496.mat[0], v_496.mat[1], v_496.mat[2], v_496.mat[3]),
      },
      YY: {
        value: new THREE.Vector4(v_496.mat2[0], v_496.mat2[1], v_496.mat2[2], v_496.mat2[3]),
      },
      Y1q: {
        value: new THREE.Vector4(0, 0, 0, 0),
      },
      Y1O: {
        value: new THREE.Vector4(0, 0, 0, 0),
      },
      Yy: {
        value: v_496.fade0,
      },
      Yz: {
        value: v_496.fade1,
      },
      Y14: {
        value: 1,
      },
      Y1N: {
        value: new THREE.Vector2(0.5, p_182 * 0.5),
      },
      Yb: {
        value: v_455[1 - p_182].depthTexture,
      },
      Ya: {
        value: 0,
      },
      ...v_453,
    }
    const v_498 = {
      ...v_436,
      ...v_437,
      ...v_497,
      ...v_495,
    }
    const v_499 = new THREE.Group()
    v_499.matrixAutoUpdate = false
    v_431.add(v_499)
    const v_500 = (p_183: THREE.BufferGeometry, p_184: THREE.Material, p_185: number) => {
      const v_514 = new THREE.Mesh(p_183, p_184)
      v_514.frustumCulled = false
      v_514.renderOrder = p_185
      v_499.add(v_514)
      return v_514
    }
    const v_501 = (p_186: number) => {
      const v_515 = {
        ...v_498,
        YK: {
          value: p_186,
        },
      }
      const v_516 = p_186
        ? {
            polygonOffset: true,
            polygonOffsetFactor: 1,
            polygonOffsetUnits: 2,
          }
        : {}
      const v_517 = p_186 ? p_179.skin : p_179.stocking
      const v_518 = v_500(
        v_517,
        new THREE.ShaderMaterial({
          vertexShader: GLSL_COMMON_VERTEX,
          fragmentShader: GLSL_DEPTH_PEEL_FRAG,
          uniforms: v_515,
          side: THREE.DoubleSide,
          colorWrite: false,
          ...v_461,
          ...v_516,
        }),
        0,
      )
      const v_519 = v_500(
        v_517,
        new THREE.ShaderMaterial({
          vertexShader: GLSL_COMMON_VERTEX,
          fragmentShader: GLSL_LIGHTING_FRAG,
          uniforms: v_515,
          side: THREE.DoubleSide,
          depthFunc: THREE.EqualDepth,
          depthWrite: false,
          ...v_461,
          ...v_516,
        }),
        1,
      )
      return [v_518, v_519]
    }
    const v_502 = {
      Y1L: v_435.Y1L,
      Y1Q: v_457,
      Yx: {
        value: createThreeColor(v_496.outline),
      },
      Y1x: v_456,
      Yj: v_497.Yj,
      YJ: v_497.YJ,
      Yy: v_497.Yy,
      Yz: v_497.Yz,
      Y14: v_497.Y14,
      ...v_495,
    }
    const v_503 = (p_187: number) =>
      v_500(
        p_187 ? p_179.skin : p_179.stocking,
        new THREE.ShaderMaterial({
          vertexShader: GLSL_STOCKING_VERT,
          fragmentShader: GLSL_STOCKING_FRAG,
          uniforms: {
            ...v_502,
            YK: {
              value: p_187,
            },
          },
          side: THREE.BackSide,
          ...v_461,
        }),
        2,
      )
    const v_504 = v_501(0)
    const v_505 = v_501(1)
    const v_506 = [...v_505, v_503(1)]
    v_503(0)
    const v_507 = new THREE.Group()
    v_507.matrixAutoUpdate = false
    v_458.add(v_507)
    const v_508 = (p_188: THREE.BufferGeometry, p_189: THREE.Mesh, p_190: number) => {
      const v_520 = new THREE.Mesh(p_188, p_189.material as THREE.Material)
      v_520.frustumCulled = false
      v_520.renderOrder = p_190
      v_507.add(v_520)
      return v_520
    }
    v_508(p_179.stockingLow, v_504[0], 0)
    v_508(p_179.stockingLow, v_504[1], 1)
    v_506.push(v_508(p_179.skin, v_505[0], 0), v_508(p_179.skin, v_505[1], 1))
    const v_509 = {
      ...v_436,
      ...v_495,
      Y7: {
        value: new THREE.Matrix4(),
      },
      Y6: {
        value: createThreeColor('#f6f3f4'),
      },
      Y8: {
        value: new THREE.Vector3(0.8, 0.74, 0.86),
      },
      Yy: v_497.Yy,
      Yz: v_497.Yz,
      Y14: v_497.Y14,
    }
    const v_510 = v_500(
      v_462,
      new THREE.ShaderMaterial({
        vertexShader: GLSL_SKIN_VERT,
        fragmentShader: GLSL_SKIN_FRAG,
        uniforms: v_509,
        side: THREE.DoubleSide,
        ...v_461,
      }),
      1.5,
    )
    v_510.visible = false
    const v_511 = new THREE.Mesh(
      p_179.stockingLow,
      new THREE.ShaderMaterial({
        vertexShader: GLSL_WETMAP_SEED_VERT,
        fragmentShader: GLSL_WETMAP_SEED_FRAG,
        uniforms: {
          ...v_451,
          Y14: v_497.Y14,
          ...v_495,
        },
        depthTest: false,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.CustomBlending,
        blendEquation: THREE.MaxEquation,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneFactor,
      }),
    )
    v_511.frustumCulled = false
    v_511.matrixAutoUpdate = false
    v_450.add(v_511)
    const v_512 = new THREE.Mesh(
      p_179.stockingLow,
      new THREE.ShaderMaterial({
        vertexShader: GLSL_SILHOUETTE_VERT,
        fragmentShader: GLSL_WHITE_FRAG,
        uniforms: {
          ...v_495,
        },
        side: THREE.DoubleSide,
        colorWrite: false,
      }),
    )
    v_512.frustumCulled = false
    v_512.matrixAutoUpdate = false
    const v_513 = new THREE.Scene()
    v_513.add(v_512)
    return {
      index: p_182,
      group: v_499,
      mirror: v_507,
      rig: v_495,
      fabric: v_497,
      outlineUniforms: v_502,
      stocking: v_504[1],
      skin: v_505[1],
      skinParts: v_506,
      shadow: v_511,
      caster: v_512,
      castScene: v_513,
      bow: v_510,
      bowU: v_509,
      matrix: v_499.matrix,
    }
  }
  const v_463 = [fn_2(0), fn_2(1)]
  interface RigTransformData {
    T: number[]
    A: number[]
    K: number[]
    on: number
  }
  function fn_3(p_191: number, p_192: RigTransformData, p_193: ArrayLike<number>) {
    const v_521 = v_463[p_191]
    ;(v_521.rig.Y1i.value as THREE.Matrix3).fromArray(p_192.T)
    ;(v_521.rig.Y1f.value as THREE.Matrix3).fromArray(p_192.A)
    ;(v_521.rig.Y1g.value as THREE.Matrix3).fromArray(p_192.K)
    v_521.rig.Y1h.value = p_192.on
    v_521.group.matrix.fromArray(p_193)
    v_521.group.matrixWorldNeedsUpdate = true
    v_521.mirror.matrix.fromArray(p_193).premultiply(v_459)
    v_521.mirror.matrixWorldNeedsUpdate = true
    v_521.shadow.matrix.fromArray(p_193)
    v_521.shadow.matrixWorldNeedsUpdate = true
    v_521.caster.matrix.fromArray(p_193)
    v_521.caster.matrixWorldNeedsUpdate = true
  }
  function fn_4(p_194: number, p_195: number) {
    const v_522 = v_463[p_194]
    v_522.fabric.Y14.value = p_195
    v_522.group.visible = v_522.shadow.visible = v_522.mirror.visible = p_195 > 0.003
  }
  function fn_5(p_196: number) {
    for (let v_523 = 0; v_523 < 2; v_523++) {
      v_463[v_523].group.renderOrder = v_463[v_523].mirror.renderOrder = p_196 === v_523 ? 20 : 10
    }
  }
  fn_5(0)
  const v_464 = new THREE.OrthographicCamera(v_445.x, v_445.x + v_445.z, -v_445.y, -(v_445.y + v_445.w), -2, 2)
  v_464.position.set(0, 1, 0)
  v_464.up.set(0, 0, -1)
  v_464.lookAt(0, 0, 0)
  const v_465 = new THREE.Scene()
  const v_466 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const v_467 = new THREE.ShaderMaterial({
    vertexShader: GLSL_SCREEN_QUAD_VERT,
    fragmentShader: GLSL_BLUR_FRAG,
    uniforms: {
      Y1C: {
        value: null,
      },
      Y1E: {
        value: new THREE.Vector2(),
      },
    },
    depthTest: false,
    depthWrite: false,
  })
  const v_468 = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), v_467)
  v_468.frustumCulled = false
  v_465.add(v_468)
  const v_469 = new THREE.Vector3(0, 1, 0)
  function fn_6(p_197: THREE.WebGLRenderTarget, p_198: THREE.Vector3, p_199: number, p_200: number) {
    v_451.YS.value.copy(p_198)
    v_451.Yh.value = p_199
    p_178.setRenderTarget(p_197)
    p_178.clear()
    p_178.render(v_450, v_464)
    v_467.uniforms.Y1C.value = p_197.texture
    v_467.uniforms.Y1E.value.set(p_200 / v_440, 0)
    p_178.setRenderTarget(v_444)
    p_178.clear()
    p_178.render(v_465, v_466)
    v_467.uniforms.Y1C.value = v_444.texture
    v_467.uniforms.Y1E.value.set(0, p_200 / v_440)
    p_178.setRenderTarget(p_197)
    p_178.clear()
    p_178.render(v_465, v_466)
  }
  const v_470: [number, number, number][] = []
  const v_471 = new THREE.Vector3()
  const v_472 = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
  function fn_7(p_201: [number, number, number][]) {
    v_470.length = 0
    for (const v_524 of p_201) {
      v_470.push(v_524)
    }
  }
  function fn_8() {
    const v_525 = v_463[0].fabric.Y14.value > 0.003 && v_463[1].fabric.Y14.value > 0.003
    v_463[0].fabric.Ya.value = v_525 ? v_463[1].fabric.Y14.value : 0
    v_463[1].fabric.Ya.value = v_525 ? v_463[0].fabric.Y14.value : 0
    if (!v_525 || !v_470.length) {
      return
    }
    const v_526 = v_436.YM.value
    v_454.position.set(0, 0.45, 0.05).addScaledVector(v_526, 2.5)
    v_454.up.set(0, 1, 0)
    v_454.lookAt(0, 0.45, 0.05)
    v_454.updateMatrixWorld()
    let v_527 = Number.POSITIVE_INFINITY
    let v_528 = Number.NEGATIVE_INFINITY
    let v_529 = Number.POSITIVE_INFINITY
    let v_530 = Number.NEGATIVE_INFINITY
    let v_531 = Number.POSITIVE_INFINITY
    let v_532 = Number.NEGATIVE_INFINITY
    for (const v_534 of v_470) {
      v_471.set(v_534[0], v_534[1], v_534[2]).applyMatrix4(v_454.matrixWorldInverse)
      v_527 = Math.min(v_527, v_471.x)
      v_528 = Math.max(v_528, v_471.x)
      v_529 = Math.min(v_529, v_471.y)
      v_530 = Math.max(v_530, v_471.y)
      v_531 = Math.min(v_531, -v_471.z)
      v_532 = Math.max(v_532, -v_471.z)
    }
    const v_533 = 0.14
    v_454.left = v_527 - v_533
    v_454.right = v_528 + v_533
    v_454.bottom = v_529 - v_533
    v_454.top = v_530 + v_533
    v_454.near = Math.max(0.05, v_531 - 0.3)
    v_454.far = v_532 + 0.3
    v_454.updateProjectionMatrix()
    v_453.Yc.value.multiplyMatrices(v_472, v_454.projectionMatrix).multiply(v_454.matrixWorldInverse)
    for (let v_535 = 0; v_535 < 2; v_535++) {
      p_178.setRenderTarget(v_455[v_535])
      p_178.clear()
      p_178.render(v_463[v_535].castScene, v_454)
    }
  }
  let v_473 = ''
  const v_474 = new THREE.Vector3()
  const v_475 = new THREE.Color()
  function fn_9(p_202 = false) {
    const v_536 = v_436.YM.value
    const v_537 = v_474.copy(v_536)
    if (v_537.y < 0.45) {
      const v_541 = Math.hypot(v_537.x, v_537.z) || 1
      const v_542 = Math.sqrt(0.7975) / v_541
      v_537.set(v_537.x * v_542, 0.45, v_537.z * v_542)
    }
    const v_538 = `${Math.round(v_536.x * 1000)},${Math.round(v_536.y * 1000)},${Math.round(v_536.z * 1000)}`
    if (v_538 === v_473 && !p_202) {
      return
    }
    const v_539 = p_178.getClearColor(v_475)
    const v_540 = p_178.getClearAlpha()
    p_178.setClearColor(0, 1)
    fn_6(v_442, v_537, 0, 1.7)
    if (p_202 || !v_473) {
      fn_6(v_443, v_469, 1, 3.4)
    }
    fn_8()
    v_473 = v_538
    p_178.setRenderTarget(null)
    p_178.setClearColor(v_539, v_540)
  }
  const v_476 = new THREE.Vector3(-0.55, 0.78, 0.42).normalize()
  const v_477 = new THREE.Vector3(0.78, 0.22, -0.58).normalize()
  const v_478 = new THREE.Quaternion()
  const v_479 = new THREE.Quaternion()
  const v_480 = new THREE.Vector3()
  function fn_10(p_203: number, p_204 = 0) {
    v_478.setFromAxisAngle(v_469, p_203)
    v_436.YM.value.copy(v_476).applyQuaternion(v_478)
    v_436.Y1m.value.copy(v_477).applyQuaternion(v_478)
    if (p_204 < 0) {
      v_479.setFromAxisAngle(v_480.set(-Math.cos(p_203), 0, Math.sin(p_203)), p_204 * 0.8)
      v_436.YM.value.applyQuaternion(v_479)
      v_436.Y1m.value.applyQuaternion(v_479)
    }
  }
  const v_481 = new THREE.ShaderMaterial({
    vertexShader: GLSL_SCREEN_QUAD_VERT,
    fragmentShader: GLSL_POST_COMPOSITE_FRAG,
    uniforms: {
      Yf: {
        value: null,
      },
      Yl: {
        value: null,
      },
      Y1L: {
        value: v_432,
      },
    },
    depthTest: true,
    depthWrite: true,
    depthFunc: THREE.AlwaysDepth,
  })
  const v_482 = new THREE.Scene()
  const v_483 = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), v_481)
  v_483.frustumCulled = false
  v_482.add(v_483)
  const v_484 = new THREE.Color()
  function fn_11(
    p_205: number,
    p_206: ReturnType<typeof generateOutfitThumbnailCanvas>,
    p_207: ArrayLike<number> | null = null,
  ) {
    const v_543 = v_463[p_205]
    const v_544 = v_543.fabric
    v_544.Yp.value.set(p_206.dye)
    v_544.Yq.value.set(p_206.dye2)
    v_544.Y1v.value.set(p_206.sheen)
    v_544.Y1F.value = p_206.stripe
    v_544.Y1r.value.set(p_206.shade[0], p_206.shade[1], p_206.shade[2])
    v_544.Y1I.value = p_206.through
    v_544.Y1w.value = p_206.sheenAmt
    v_543.outlineUniforms.Yx.value.set(p_206.outline)
    v_544.Yk.value = p_206.denier
    v_544.Y15.value = p_206.pattern
    v_544.YI.value = p_206.gloss
    v_544.Yj.value = p_206.cuffY
    v_544.YJ.value = p_206.hasCuff
    v_544.Yi.value = p_206.cuff
    v_544.Y2.value = p_206.band
    v_544.YH.value = p_206.garter
    v_544.Y19.value = p_206.print
    v_544.YX.value.set(p_206.mat[0], p_206.mat[1], p_206.mat[2], p_206.mat[3])
    v_544.YY.value.set(p_206.mat2[0], p_206.mat2[1], p_206.mat2[2], p_206.mat2[3])
    v_484.set(p_206.secretColor)
    v_544.Y1q.value.set(v_484.r, v_484.g, v_484.b, p_206.secret)
    if (p_206.wetDye) {
      v_484.set(p_206.wetDye)
      v_544.Y1O.value.set(v_484.r, v_484.g, v_484.b, 0.85)
    } else {
      v_544.Y1O.value.set(0, 0, 0, 0)
    }
    for (const v_545 of v_543.skinParts) {
      v_545.visible = p_206.skinVisible
    }
    v_544.Yy.value = p_206.fade0
    v_544.Yz.value = p_206.fade1
    v_543.bow.visible = !!p_206.bow && !!p_207
    if (v_543.bow.visible && p_207) {
      v_543.bowU.Y7.value.fromArray(p_207)
      v_543.bowU.Y6.value.set(p_206.dye2)
    }
  }
  const v_485 = new Map([[0, [v_439.material, v_449.material]]])
  let v_486 = SCENE_PRESETS_CONFIG.studio
  let v_487 = BACKDROP_COLORS_CONFIG.lilac
  let v_488 = 0
  let v_489 = true
  const v_490 = (p_208: number) => {
    if (!v_485.has(p_208)) {
      v_485.set(p_208, [v_438(p_208), v_448(p_208)])
    }
    return v_485.get(p_208)
  }
  function fn_12(p_209: string | BackdropColorItem) {
    v_487 = typeof p_209 === 'string' ? BACKDROP_COLORS_CONFIG[p_209] || resolveBackdropGlowColor(p_209) : p_209
    if (v_486.id === 0) {
      v_435.Y5.value.set(v_487.top)
      v_435.Y3.value.set(v_487.bottom)
      v_435.Y4.value.set(v_487.glow)
      v_447.YC.value.set(v_487.floor)
      v_447.Y1t.value.set(v_487.shadow)
    }
  }
  function fn_13(p_210: string) {
    v_486 = SCENE_PRESETS_CONFIG[p_210] || SCENE_PRESETS_CONFIG.studio
    const v_546 = v_486
    const v_547 = v_546.light
    const v_548 = v_546.floor
    const v_matPair = v_490(v_546.id)
    if (v_matPair) {
      ;[v_439.material, v_449.material] = v_matPair
    }
    v_436.YL.value.set(v_547.key)
    v_436.Y1l.value.set(v_547.rim)
    v_436.YB.value.set(v_547.fillTop[0], v_547.fillTop[1], v_547.fillTop[2])
    v_436.YA.value.set(v_547.fillBottom[0], v_547.fillBottom[1], v_547.fillBottom[2])
    v_436.Y1j.value.set(v_547.rim2)
    v_436.Y1k.value.set(v_547.rim2Dir[0], v_547.rim2Dir[1], v_547.rim2Dir[2]).normalize()
    v_436.Yw.value.set(v_547.envLo[0], v_547.envLo[1], v_547.envLo[2])
    v_436.Yv.value.set(v_547.envHi[0], v_547.envHi[1], v_547.envHi[2])
    v_436.Yr.value.set(v_547.envA[0], v_547.envA[1], v_547.envA[2])
    v_436.Ys.value.set(v_547.envADir[0], v_547.envADir[1], v_547.envADir[2]).normalize()
    v_436.Yt.value.set(v_547.envB[0], v_547.envB[1], v_547.envB[2])
    v_436.Yu.value.set(v_547.envBDir[0], v_547.envBDir[1], v_547.envBDir[2]).normalize()
    v_436.Ye.value = v_547.caustic
    v_447.Y1t.value.set(v_548.shadow)
    v_484.set(v_548.mark)
    v_447.YV.value.set(v_484.r, v_484.g, v_484.b, v_548.markAmt)
    v_447.Y10.value = v_489 ? v_548.mirror : 0
    v_447.Y1b.value = v_548.puddleLight === undefined ? 1 : v_548.puddleLight
    v_488 = v_548.mirrorFall || 1.6
    if (v_546.id === 0) {
      fn_12(v_487)
    }
    return v_546
  }
  function fn_14(p_211: string, p_212: THREE.Camera) {
    const v_549 = SCENE_PRESETS_CONFIG[p_211]
    if (!v_549 || v_485.has(v_549.id) || !p_178.compileAsync) {
      return Promise.resolve()
    }
    const v_warmPair = v_490(v_549.id)
    if (!v_warmPair) {
      return Promise.resolve()
    }
    const [v_550, v_551] = v_warmPair
    const v_552 = new THREE.Scene()
    const v_553 = new THREE.Mesh(v_439.geometry, v_550)
    const v_554 = new THREE.Mesh(v_449.geometry, v_551)
    v_553.frustumCulled = v_554.frustumCulled = false
    v_552.add(v_553, v_554)
    const v_555 = p_178.getRenderTarget()
    p_178.setRenderTarget(v_460)
    const v_556 = p_178.compileAsync(v_552, p_212).catch(() => {})
    p_178.setRenderTarget(v_555)
    return v_556
  }
  const v_491 = (p_213: THREE.Vector3) => {
    p_213.y = -p_213.y
  }
  const v_492 = [v_436.YM, v_436.Y1m, v_436.Y1k, v_436.Ys, v_436.Yu]
  let v_493 = 0.5
  function fn_15(p_214: number, p_215: number, p_216 = v_493) {
    v_493 = p_216
    v_460.setSize(Math.max(4, Math.round(p_214 * p_216)), Math.max(4, Math.round(p_215 * p_216)))
  }
  function fn_16(p_217: boolean) {
    v_489 = p_217
    v_447.Y10.value = p_217 ? v_486.floor.mirror : 0
  }
  function fn_17(p_218: THREE.Camera) {
    if (v_447.Y10.value <= 0 || p_218.position.y < 0.03) {
      return false
    }
    for (const v_559 of v_492) {
      v_491(v_559.value)
    }
    v_436.Y1K.value = -1
    v_436.Y11.value = v_488
    v_453.Yc.value.multiply(v_459)
    const v_557 = p_178.getClearColor(v_475)
    const v_558 = p_178.getClearAlpha()
    p_178.setClearColor(0, 0)
    p_178.setRenderTarget(v_460)
    p_178.clear()
    p_178.render(v_458, p_218)
    p_178.setRenderTarget(null)
    p_178.setClearColor(v_557, v_558)
    v_453.Yc.value.multiply(v_459)
    v_436.Y1K.value = 1
    v_436.Y11.value = 0
    for (const v_560 of v_492) {
      v_491(v_560.value)
    }
    return true
  }
  return {
    scene: v_431,
    floor: v_449,
    legs: v_463,
    uniforms: {
      light: v_436,
      fabric: v_437,
      floor: v_447,
      bg: v_435,
    },
    setScene: fn_13,
    setBackdrop: fn_12,
    warmScene: fn_14,
    renderMirror: fn_17,
    resizeMirror: fn_15,
    setMirror: fn_16,
    lineWidth: v_457,
    blank: v_434,
    get sceneNow() {
      return v_486
    },
    get backdropNow() {
      return v_487
    },
    viewport: v_432,
    ripples: v_446,
    setStocking: fn_11,
    setLegPose: fn_3,
    setLegOpacity: fn_4,
    setOrder: fn_5,
    setCastPoints: fn_7,
    aimLights: fn_10,
    bakeShadow: fn_9,
    shadowScene: v_450,
    blit(p_219: THREE.Texture, p_220: THREE.Texture | null) {
      v_481.uniforms.Yf.value = p_219
      v_481.uniforms.Yl.value = p_220
      p_178.render(v_482, v_466)
    },
  }
}

export { createShaderMaterialInstance, initLookMaterialManager, updateMaterialUniforms }
