export interface ActivePointerRecord {
  x: number
  y: number
  x0: number
  y0: number
  t0: number
  orbit: boolean
  pan?: boolean
}

export interface PrimaryPointerRecord {
  id: number
  x: number
  y: number
  acc: number
  pending: RayHit | null
  age: number
}

export interface SecondaryPointerRecord {
  d: number
  mx: number
  my: number
  dist: number
}

export interface ThumbnailRenderJob {
  kind: string
  canvas: HTMLCanvasElement
  legs?: (Partial<OutfitConfig> | undefined)[]
  scene?: string
}

export interface CapturePendingRecord {
  name: string
  done: (value?: unknown) => void
}

declare global {
  interface Window {
    __app?: object
    __capture?: (name?: string) => Promise<unknown>
    __advance?: (timeSeconds: number, fps?: number) => void
    __shot?: (name?: string) => Promise<Response>
    __YUSI_DPR__?: number
  }
}

// 雨丝 Wet Denier Lab — 应用主入口与运行循环调度 (Application Orchestrator & Loop)
import * as THREE from 'three'
import { SoundSynthesizer } from './audio'
import {
  applyOutfitSettingsToMaterial,
  bakePatternToCanvas,
  createOutfitConfig,
  generateOutfitThumbnailCanvas,
  OUTFIT_PRESETS_LIST,
  type OutfitConfig,
  POSE_NAMES_LIST,
  type PresetOutfit,
  SCENE_NAMES_LIST,
  SCENE_PRESETS_CONFIG,
} from './constants'
import { fetchAndProcessModel, type LegGeometryData } from './geometry'
import { initLookMaterialManager } from './materials'

type LookMaterialManager = ReturnType<typeof initLookMaterialManager>

import { BodyPosingController, type CollisionMeshGeometry } from './rigging'
import {
  createRadioPillGroup,
  createRangeSlider,
  createShareUrlFromLook,
  type LookSpecification,
  parseLookFromHash,
  type SceneUIHandle,
  type WardrobeUIHandle,
} from './ui'
import { type RayHit, WaterSimulationSystem } from './water'
import { WetmapBufferManager } from './wetmap'

export function mountYusi(rootEl: HTMLElement): () => void {
  let disposed = false
  let rafId = 0
  let resizeObserver: ResizeObserver | null = null
  const abortController = new AbortController()
  const { signal } = abortController
  const $query = <T extends HTMLElement = HTMLElement>(selector: string): T => rootEl.querySelector<T>(selector) as T
  const mainCanvas = $query('#view') as HTMLCanvasElement
  const isMobileOrCoarsePointer = matchMedia('(pointer: coarse)').matches || Math.min(screen.width, screen.height) < 600
  const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  const IS_PRODUCTION = false
  const MODEL_BIN_URL = `${import.meta.env.BASE_URL}assets/m-60a3b5f1d5.bin`

  const webglRenderer = new THREE.WebGLRenderer({
    canvas: mainCanvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  webglRenderer.autoClear = false
  webglRenderer.setClearColor(15920883, 1)
  const mainCamera = new THREE.PerspectiveCamera(30, 1, 0.02, 12)
  const soundSynthesizer = new SoundSynthesizer()
  const layoutState = {
    wide: false,
    roomy: false,
    insetL: 0,
    insetR: 0,
  }
  const mediaQueryWide = matchMedia('(min-aspect-ratio: 1/1) and (min-width: 600px)')
  const mediaQueryRoomy = matchMedia('(min-width: 1000px) and (min-height: 600px)')
  const mediaQueryFinePointer = matchMedia('(hover: hover) and (pointer: fine)')
  const DEFAULT_CAMERA_VIEW = {
    yaw: 0.62,
    pitch: 0.1,
    dist: 1.95,
    target: new THREE.Vector3(0, 0.43, 0.035),
  }
  const cameraViewController = {
    yaw: DEFAULT_CAMERA_VIEW.yaw,
    pitch: DEFAULT_CAMERA_VIEW.pitch,
    dist: DEFAULT_CAMERA_VIEW.dist + 0.5,
    target: DEFAULT_CAMERA_VIEW.target.clone(),
    cur: {
      yaw: DEFAULT_CAMERA_VIEW.yaw + 0.5,
      pitch: 0.18,
      dist: DEFAULT_CAMERA_VIEW.dist + 0.9,
      target: DEFAULT_CAMERA_VIEW.target.clone(),
    },
  }
  const CAMERA_MIN_DISTANCE = 0.2
  const CAMERA_MAX_DISTANCE = 3.2
  function updateCameraTarget() {
    cameraViewController.yaw = DEFAULT_CAMERA_VIEW.yaw
    cameraViewController.pitch = DEFAULT_CAMERA_VIEW.pitch
    cameraViewController.dist = DEFAULT_CAMERA_VIEW.dist
    cameraViewController.target.copy(DEFAULT_CAMERA_VIEW.target)
  }
  function animateCameraTo(p_512: number) {
    const v_1247 = 1 - Math.exp(-p_512 * 9)
    const v_1248 = cameraViewController.cur
    v_1248.yaw += (cameraViewController.yaw - v_1248.yaw) * v_1247
    v_1248.pitch += (cameraViewController.pitch - v_1248.pitch) * v_1247
    v_1248.dist += (cameraViewController.dist - v_1248.dist) * v_1247
    v_1248.target.lerp(cameraViewController.target, v_1247)
    const v_1249 = Math.cos(v_1248.pitch)
    mainCamera.position.set(
      v_1248.target.x + Math.sin(v_1248.yaw) * v_1249 * v_1248.dist,
      v_1248.target.y + Math.sin(v_1248.pitch) * v_1248.dist,
      v_1248.target.z + Math.cos(v_1248.yaw) * v_1249 * v_1248.dist,
    )
    mainCamera.lookAt(v_1248.target)
    mainCamera.updateMatrixWorld()
    const v_1250 = mainCanvas.clientWidth
    const v_1251 = mainCanvas.clientHeight
    const v_1252 = 1 - Math.exp(-p_512 * 10)
    pointerDeltaY = !layoutState.wide && rootEl.classList.contains('sheet-open') ? 1 : 0
    pointerDeltaX += (pointerDeltaY - pointerDeltaX) * v_1252
    pointerLastY = layoutState.wide ? (layoutState.insetR - layoutState.insetL) / 2 : 0
    pointerLastX += (pointerLastY - pointerLastX) * v_1252
    if (Math.abs(pointerLastY - pointerLastX) < 0.4) {
      pointerLastX = pointerLastY
    }
    if (pointerDeltaX > 0.002) {
      const v_1253 = 1 + pointerDeltaX * 0.75
      const v_1254 = v_1250 / v_1253
      const v_1255 = v_1251 / v_1253
      mainCamera.setViewOffset(v_1254, v_1255, -(v_1250 - v_1254) / 2, -v_1251 * 0.03 * pointerDeltaX, v_1250, v_1251)
    } else if (Math.abs(pointerLastX) > 0.4) {
      mainCamera.setViewOffset(v_1250, v_1251, pointerLastX, 0, v_1250, v_1251)
    } else if (mainCamera.view?.enabled) {
      mainCamera.clearViewOffset()
    }
  }
  let pointerDeltaX = 0
  let pointerDeltaY = 0
  let pointerLastX = 0
  let pointerLastY = 0
  const mainRenderTarget = new THREE.WebGLRenderTarget(1, 1, {
    type: THREE.HalfFloatType,
    samples: 4,
  })
  mainRenderTarget.depthTexture = new THREE.DepthTexture(1, 1, THREE.UnsignedIntType)
  let lookMaterialManager: LookMaterialManager
  let legGeometryData: LegGeometryData
  let bodyPosingController: BodyPosingController
  let surfaceCollisionMesh: CollisionMeshGeometry
  let wetmapBufferManager: WetmapBufferManager
  let waterSimulationSystem: WaterSimulationSystem
  let renderResolutionScale = 1
  function handleResize() {
    const v_1256 = mainCanvas.clientWidth
    const v_1257 = mainCanvas.clientHeight
    const v_1258 = (isMobileOrCoarsePointer ? 2200000 : 4200000) * renderResolutionScale
    const v_1259 =
      (!IS_PRODUCTION && window.__YUSI_DPR__) ||
      Math.min(window.devicePixelRatio || 1, isMobileOrCoarsePointer ? 2.5 : 2, Math.sqrt(v_1258 / (v_1256 * v_1257)))
    webglRenderer.setPixelRatio(v_1259)
    webglRenderer.setSize(v_1256, v_1257, false)
    mainCamera.aspect = v_1256 / v_1257
    mainCamera.fov = v_1256 / v_1257 < 0.75 ? 34 : 30
    mainCamera.updateProjectionMatrix()
    const v_1260 = webglRenderer.getDrawingBufferSize(new THREE.Vector2())
    mainRenderTarget.setSize(v_1260.x, v_1260.y)
    if (lookMaterialManager) {
      lookMaterialManager.viewport.copy(v_1260)
      lookMaterialManager.resizeMirror(v_1260.x, v_1260.y, isMobileOrCoarsePointer ? 0.34 : 0.5)
    }
  }
  const appGlobalState = {
    mode: 'water',
    slow: false,
    rain: false,
    splashes: 0,
    scene: 'studio',
    backdrop: 'lilac',
  }
  async function bootstrapApplication() {
    const v_1261 = performance.now()
    legGeometryData = await fetchAndProcessModel(MODEL_BIN_URL, {
      levels: 2,
    })
    if (disposed) {
      return
    }
    const v_1262 = performance.now() - v_1261
    lookMaterialManager = initLookMaterialManager(webglRenderer, legGeometryData)
    bodyPosingController = new BodyPosingController(legGeometryData.collision, lookMaterialManager)
    surfaceCollisionMesh = bodyPosingController.surface
    wetmapBufferManager = new WetmapBufferManager(
      webglRenderer,
      legGeometryData.stockingLow,
      surfaceCollisionMesh,
      isMobileOrCoarsePointer ? 1024 : 2048,
      lookMaterialManager.legs,
    )
    waterSimulationSystem = new WaterSimulationSystem({
      surface: surfaceCollisionMesh,
      wetmap: wetmapBufferManager,
      mobile: isMobileOrCoarsePointer,
    })
    updateLegPoseMatrices()
    lookMaterialManager.uniforms.floor.Y1a.value = waterSimulationSystem.puddleTex
    lookMaterialManager.uniforms.floor.Y1n.value = waterSimulationSystem.ripples
    handleResize()
    resizeObserver = new ResizeObserver(handleResize)
    resizeObserver.observe(mainCanvas)
    bindGlobalUserEvents()
    updateResponsiveLayout()
    addEventListener('resize', updateResponsiveLayout, { signal })
    addEventListener('resize', () => adjustDPRForPerformance(1), { signal })
    document.addEventListener('visibilitychange', () => adjustDPRForPerformance(1.5), { signal })
    const v_1263 = parseLookFromHash(location.hash)
    if (v_1263) {
      deserializeAndApplyLook(v_1263)
    }
    addEventListener(
      'hashchange',
      () => {
        const v_1264 = parseLookFromHash(location.hash)
        if (v_1264) {
          deserializeAndApplyLook(v_1264)
        }
      },
      { signal },
    )
    if (!IS_PRODUCTION) {
      window.__app = {
        THREE: THREE,
        renderer: webglRenderer,
        camera: mainCamera,
        view: cameraViewController,
        look: lookMaterialManager,
        leg: legGeometryData,
        body: bodyPosingController,
        surface: surfaceCollisionMesh,
        wetmap: wetmapBufferManager,
        water: waterSimulationSystem,
        state: appGlobalState,
        pick: raycastSurfacePick,
        splashAt: pourWaterSplashAt,
        setPose: switchLegPose,
        wear: wearOutfitOption,
        wearPreset: applyOutfitPreset,
        wearRandom: applyRandomOutfit,
        setScene: switchScene,
        setBackdrop: switchBackdropColor,
        setRain: toggleRainFlow,
        setPanel: toggleDrawerPanel,
        applyLayout: updateResponsiveLayout,
        currentLook: serializeCurrentLook,
        applyLook: deserializeAndApplyLook,
        lookUrl: createShareUrlFromLook,
        unpackLook: parseLookFromHash,
        layout: layoutState,
        SCENES: SCENE_PRESETS_CONFIG,
        outfit: currentOutfitState,
        PRESETS: OUTFIT_PRESETS_LIST,
        audio: soundSynthesizer,
        legMs: v_1262,
        thumbJobs: thumbnailRenderQueue,
        get wardrobe() {
          return wardrobeDrawerPanel
        },
        get scenePicker() {
          return scenePickerDrawerPanel
        },
      }
    }
    rafId = requestAnimationFrame(animationRenderLoop)
    setTimeout(() => {
      if (!disposed) {
        rootEl.classList.add('ready')
      }
    }, 120)
  }
  let initialSplashFired = false
  function triggerInitialSplash() {
    if (initialSplashFired || waterSimulationSystem.time < 1.4) {
      return
    }
    initialSplashFired = true
    if (appGlobalState.splashes > 0) {
      return
    }
    const v_1265 = projectWorldPointToScreen(new THREE.Vector3(...bodyPosingController.point(0, 0, 0.33, 0.06)))
    if (v_1265) {
      pourWaterSplashAt(v_1265, false)
    }
  }
  const currentOutfitState = {
    legs: [createOutfitConfig({}), createOutfitConfig({})],
    target: -1,
  }
  function wearOutfitOption(patch: Partial<OutfitConfig>, ...args: number[]) {
    let targetLeg = args.length > 0 ? args[0] : currentOutfitState.target
    if (bodyPosingController.solo && args.length < 1) {
      targetLeg = -1
    }
    for (let i = 0; i < 2; i++) {
      if ((targetLeg !== 0 && targetLeg !== 1) || i === targetLeg) {
        currentOutfitState.legs[i] = createOutfitConfig({
          ...currentOutfitState.legs[i],
          ...patch,
        })
        renderOutfitThumbnails(i)
      }
    }
  }
  function updateUIForOutfitChange(legIndex: number, outfit: OutfitConfig) {
    const thumb = generateOutfitThumbnailCanvas(outfit)
    lookMaterialManager.setStocking(
      legIndex,
      thumb,
      thumb.bow ? bakePatternToCanvas(legGeometryData.collision, thumb.cuffY) : null,
    )
    return thumb
  }
  function renderOutfitThumbnails(legIndex: number) {
    const thumb = updateUIForOutfitChange(legIndex, currentOutfitState.legs[legIndex])
    wetmapBufferManager.setLegWater(legIndex, thumb.water)
    waterSimulationSystem.setLegWater(legIndex, thumb.water)
  }
  let activeOutfitSwatch: OutfitConfig[] | null = null
  function highlightSelectedSwatch(index: number | null) {
    if (index === null) {
      if (!activeOutfitSwatch) {
        return
      }
      currentOutfitState.legs[0] = activeOutfitSwatch[0]
      currentOutfitState.legs[1] = activeOutfitSwatch[1]
      activeOutfitSwatch = null
    } else {
      if (!activeOutfitSwatch) {
        activeOutfitSwatch = currentOutfitState.legs.slice()
      }
      const preset = OUTFIT_PRESETS_LIST[index]
      const legs = preset.legs || [preset.both, preset.both]
      for (let i = 0; i < 2; i++) {
        currentOutfitState.legs[i] = createOutfitConfig(legs[i])
      }
    }
    renderOutfitThumbnails(0)
    renderOutfitThumbnails(1)
  }
  let temporaryPoseState = {
    leg: -1,
    until: 0,
  }
  function refreshOutfitCustomSwatches(targetLeg: number) {
    currentOutfitState.target = targetLeg
    if ((targetLeg === 0 || targetLeg === 1) && !bodyPosingController.solo) {
      temporaryPoseState = {
        leg: targetLeg,
        until: performance.now() + 900,
      }
    }
  }
  function applyOutfitPreset(preset: PresetOutfit) {
    activeOutfitSwatch = null
    const legs = preset.legs || [preset.both, preset.both]
    for (let i = 0; i < 2; i++) {
      currentOutfitState.legs[i] = createOutfitConfig({})
      wearOutfitOption(legs[i] || {}, i)
    }
    if (wardrobeDrawerPanel) {
      wardrobeDrawerPanel.sync()
    }
  }
  function applyRandomOutfit() {
    const v_1274 = applyOutfitSettingsToMaterial()
    applyOutfitPreset(
      Math.random() < 0.8
        ? {
            name: 'random',
            both: v_1274,
          }
        : {
            name: 'random',
            legs: [v_1274, applyOutfitSettingsToMaterial()],
          },
    )
  }
  let randomOutfitCounter = 0
  let isRandomOutfitSpinning = false
  function updatePresetUISelection(sceneKey: string) {
    adjustDPRForPerformance(1.5)
    const v_1275 = lookMaterialManager.setScene(sceneKey)
    appGlobalState.scene = SCENE_PRESETS_CONFIG[sceneKey] ? sceneKey : 'studio'
    waterSimulationSystem.setLook(v_1275.water)
    waterSimulationSystem.setRainStyle(v_1275.id === 1 ? 'shower' : 'rain')
    if (soundSynthesizer.setScene) {
      soundSynthesizer.setScene(appGlobalState.scene)
    }
    updateSceneUISelection()
    if (v_1275.rainOn && !appGlobalState.rain) {
      toggleRainFlow(true)
      isRandomOutfitSpinning = true
    } else if (!v_1275.rainOn && isRandomOutfitSpinning) {
      toggleRainFlow(false)
      isRandomOutfitSpinning = false
    }
    $query('#rainBtn span').textContent = v_1275.rainLabel
    if (scenePickerDrawerPanel) {
      scenePickerDrawerPanel.sync()
    }
  }
  function switchScene(sceneKey: string, options?: { instant?: boolean }) {
    if (!SCENE_PRESETS_CONFIG[sceneKey] || sceneKey === appGlobalState.scene) {
      return
    }
    if (options?.instant) {
      randomOutfitCounter++
      updatePresetUISelection(sceneKey)
      return
    }
    randomOutfitCounter++
    const v_1276 = randomOutfitCounter
    rootEl.classList.add('scene-out')
    Promise.all([
      lookMaterialManager.warmScene(sceneKey, mainCamera),
      new Promise<void>((resolve) => setTimeout(resolve, 220)),
    ]).then(() => {
      if (v_1276 === randomOutfitCounter) {
        updatePresetUISelection(sceneKey)
        setTimeout(() => {
          if (v_1276 !== randomOutfitCounter) {
            return
          }
          const v_1277 = rootEl.classList
          v_1277.add('scene-in')
          v_1277.remove('scene-out')
          setTimeout(() => v_1277.remove('scene-in'), 450)
        }, 60)
      }
    })
  }
  function switchBackdropColor(colorKey: string) {
    appGlobalState.backdrop = colorKey
    lookMaterialManager.setBackdrop(colorKey)
    updateSceneUISelection()
    if (scenePickerDrawerPanel) {
      scenePickerDrawerPanel.sync()
    }
  }
  function updateSceneUISelection() {
    const v_1278 = lookMaterialManager.sceneNow
    const v_1279 = v_1278.id === 0
    rootEl.style.setProperty('--stage', v_1279 ? lookMaterialManager.backdropNow.bottom : v_1278.fade)
    rootEl.classList.toggle('dim', !!(v_1279 ? lookMaterialManager.backdropNow.dark : v_1278.dark))
  }
  function toggleRainFlow(active: boolean) {
    appGlobalState.rain = active
    isRandomOutfitSpinning = false
    waterSimulationSystem.setRain(active)
    soundSynthesizer.setRain(active)
    $query('#rainBtn').setAttribute('aria-pressed', String(active))
  }
  let scenePickerDrawerPanel: SceneUIHandle | null = null
  function switchLegPose(poseKey: string, options?: { instant?: boolean }) {
    if (bodyPosingController.setPose(poseKey, options)) {
      waterSimulationSystem.shakeOff()
      updateLegPoseMatrices()
      if (wardrobeDrawerPanel) {
        wardrobeDrawerPanel.sync()
      }
      if (options?.instant) {
        wetmapBufferManager.bake()
        lookMaterialManager.bakeShadow(true)
        lookMaterialManager.uniforms.floor.YW.value.y = Math.max(0.27, bodyPosingController.front + 0.05)
      }
    }
  }
  function updateLegPoseMatrices() {
    const v_1280 = bodyPosingController.footprint
    waterSimulationSystem.setFootprint(v_1280.x, v_1280.z, v_1280.w, v_1280.d)
    waterSimulationSystem.setLegCount(bodyPosingController.solo ? 1 : 2)
    const v_1281 = bodyPosingController.solo ? 1.95 : 2
    const v_1282 = cameraViewController.dist - DEFAULT_CAMERA_VIEW.dist
    if (Math.abs(v_1282) < 0.02 || Math.abs(v_1282 - 0.5) < 0.02) {
      cameraViewController.dist += v_1281 - DEFAULT_CAMERA_VIEW.dist
    }
    DEFAULT_CAMERA_VIEW.dist = v_1281
  }
  const tempVec3Raycast = new THREE.Vector3()
  function resetPointerRaycastTarget() {
    let v_1283 = -1
    if (temporaryPoseState.leg >= 0 && performance.now() < temporaryPoseState.until && !bodyPosingController.solo) {
      v_1283 = 1 - temporaryPoseState.leg
    } else if (!bodyPosingController.solo && cameraViewController.cur.dist < 1.3) {
      const v_1284 = cameraViewController.cur.target
      const v_1285 = bodyPosingController.distanceToLeg(0, v_1284.x, v_1284.y, v_1284.z)
      const v_1286 = bodyPosingController.distanceToLeg(1, v_1284.x, v_1284.y, v_1284.z)
      const v_1287 = v_1285 < v_1286 ? 0 : 1
      if (Math.min(v_1285, v_1286) < 0.075 && Math.abs(v_1285 - v_1286) > 0.03) {
        const v_1288 = mainCamera.position
        let v_1289 = 0
        for (const v_1290 of [-0.05, 0, 0.05]) {
          tempVec3Raycast.set(v_1284.x, v_1284.y + v_1290, v_1284.z).sub(v_1288)
          const v_1291 = tempVec3Raycast.length()
          tempVec3Raycast.divideScalar(v_1291)
          const v_1292 = surfaceCollisionMesh.raycast(
            v_1288.x,
            v_1288.y,
            v_1288.z,
            tempVec3Raycast.x,
            tempVec3Raycast.y,
            tempVec3Raycast.z,
            v_1291,
          )
          if (v_1292 && v_1292.leg !== v_1287 && v_1292.t < v_1291 - 0.02) {
            v_1289++
          }
        }
        if (v_1289 >= (bodyPosingController.away[1 - v_1287] ? 1 : 2)) {
          v_1283 = 1 - v_1287
        }
      }
    }
    bodyPosingController.setAway(0, v_1283 === 0 ? 1 : 0)
    bodyPosingController.setAway(1, v_1283 === 1 ? 1 : 0)
  }
  const mainRaycaster = new THREE.Raycaster()
  function raycastSurfacePick(screenX: number, screenY: number): RayHit | null {
    const v_1293 = mainCanvas.getBoundingClientRect()
    mainRaycaster.setFromCamera(
      new THREE.Vector2(
        ((screenX - v_1293.left) / v_1293.width) * 2 - 1,
        -((screenY - v_1293.top) / v_1293.height) * 2 + 1,
      ),
      mainCamera,
    )
    const v_1294 = mainRaycaster.ray.origin
    const v_1295 = mainRaycaster.ray.direction
    const v_1296 = surfaceCollisionMesh.raycast(
      v_1294.x,
      v_1294.y,
      v_1294.z,
      v_1295.x,
      v_1295.y,
      v_1295.z,
      10,
      bodyPosingController.awayLeg,
    )
    if (!v_1296 || v_1296.ry > 0.83) {
      return null
    }
    return {
      x: v_1296.x,
      y: v_1296.y,
      z: v_1296.z,
      nx: v_1296.nx,
      ny: v_1296.ny,
      nz: v_1296.nz,
    }
  }
  function projectWorldPointToScreen(p_531: THREE.Vector3): RayHit | null {
    const v_1297 = mainCamera.position
    const v_1298 = p_531.clone().sub(v_1297).normalize()
    const v_1299 = surfaceCollisionMesh.raycast(
      v_1297.x,
      v_1297.y,
      v_1297.z,
      v_1298.x,
      v_1298.y,
      v_1298.z,
      10,
      bodyPosingController.awayLeg,
    )
    if (v_1299) {
      return {
        x: v_1299.x,
        y: v_1299.y,
        z: v_1299.z,
        nx: v_1299.nx,
        ny: v_1299.ny,
        nz: v_1299.nz,
      }
    }
    return null
  }
  function triggerSplashCircle(p_532: number | number[]) {
    if (navigator.userActivation?.hasBeenActive) {
      navigator.vibrate?.(p_532)
    }
  }
  function triggerWaterPourStream(p_533: { x: number; y: number; z: number }): number {
    return Math.min(0.42, mainCamera.position.distanceTo(new THREE.Vector3(p_533.x, p_533.y, p_533.z)) * 0.55)
  }
  function pourWaterSplashAt(p_534: RayHit, p_535 = true) {
    waterSimulationSystem.throwAt(p_534, mainCamera.position, {
      count: isMobileOrCoarsePointer ? 26 : 32,
      reach: triggerWaterPourStream(p_534),
    })
    if (p_535) {
      appGlobalState.splashes++
      buildScenePickerDrawerUI()
      triggerSplashCircle(8)
    }
  }
  function triggerSplashSoundEffect(p_536: RayHit) {
    waterSimulationSystem.throwAt(p_536, mainCamera.position, {
      count: isMobileOrCoarsePointer ? 6 : 8,
      spread: 0.007,
      flight: 0.13,
      delay: 0.03,
      size: 0.85,
      reach: triggerWaterPourStream(p_536) * 0.9,
    })
  }
  function triggerBucketPour() {
    soundSynthesizer.unlock()
    const v_1300 = bodyPosingController.visibleLegs
    const v_1301 = v_1300.length > 1
    let v_1302 = false
    v_1300.forEach((p_537: number, p_538: number) => {
      const v_1303 = 0.32 + Math.random() * 0.3
      const v_1304 = projectWorldPointToScreen(new THREE.Vector3(...bodyPosingController.point(p_537, 0, v_1303, 0.04)))
      if (!v_1304) {
        return
      }
      const v_1305 = Math.round((isMobileOrCoarsePointer ? 120 : 170) * (v_1301 ? 0.72 : 1))
      waterSimulationSystem.throwAt(v_1304, mainCamera.position, {
        count: v_1305,
        spread: 0.045,
        size: 1.25,
        flight: 0.24,
        reach: Math.min(0.62, triggerWaterPourStream(v_1304) * 1.4),
        lift: 0.16,
        delay: 0.1,
        wait: p_538 * 0.07,
      })
      v_1302 = true
    })
    if (v_1302) {
      appGlobalState.splashes++
      buildScenePickerDrawerUI()
      triggerSplashCircle([10, 30, 14])
    }
  }
  let bucketPourCooldown = 0
  function triggerDryWipe() {
    waterSimulationSystem.beads.length = 0
    waterSimulationSystem.drops.length = 0
    waterSimulationSystem.puddle.fill(0)
    wetmapBufferManager.updateMat.uniforms.Yn.value = 3.6
    bucketPourCooldown = 0.8
  }
  const activePointersMap = new Map<number, ActivePointerRecord>()
  let primaryPointerId: PrimaryPointerRecord | null = null
  let secondaryPointerId: SecondaryPointerRecord | null = null
  const POINTER_ORBIT_SENSITIVITY_X = -1.3
  const POINTER_ORBIT_SENSITIVITY_Y = 1.15
  function handlePointerDown(dx: number, dy: number) {
    cameraViewController.yaw -= dx * 0.0085
    cameraViewController.pitch = THREE.MathUtils.clamp(
      cameraViewController.pitch + dy * 0.005,
      POINTER_ORBIT_SENSITIVITY_X,
      POINTER_ORBIT_SENSITIVITY_Y,
    )
  }
  function handlePointerMove(dx: number, dy: number) {
    const v_1306 =
      (cameraViewController.dist * 2 * Math.tan(THREE.MathUtils.degToRad(mainCamera.fov / 2))) / mainCanvas.clientHeight
    const v_1307 = new THREE.Vector3().setFromMatrixColumn(mainCamera.matrixWorld, 0)
    const v_1308 = new THREE.Vector3().setFromMatrixColumn(mainCamera.matrixWorld, 1)
    cameraViewController.target.addScaledVector(v_1307, -dx * v_1306).addScaledVector(v_1308, dy * v_1306)
    handlePointerUp()
  }
  function handlePointerUp() {
    const v_1309 = cameraViewController.target
    v_1309.x = THREE.MathUtils.clamp(v_1309.x, -0.25, 0.25)
    v_1309.y = THREE.MathUtils.clamp(v_1309.y, 0.02, 0.86)
    v_1309.z = THREE.MathUtils.clamp(v_1309.z, -0.2, 0.35)
  }
  function handlePointerWheel(factor: number, hitTarget?: RayHit | null) {
    cameraViewController.dist = THREE.MathUtils.clamp(
      cameraViewController.dist * factor,
      CAMERA_MIN_DISTANCE,
      CAMERA_MAX_DISTANCE,
    )
    if (hitTarget && factor < 1) {
      cameraViewController.target.lerp(new THREE.Vector3(hitTarget.x, hitTarget.y, hitTarget.z), 0.18)
      handlePointerUp()
    }
  }
  function bindPointerRaycastInteractions() {
    mainCanvas.addEventListener('pointerdown', (e: PointerEvent) => {
      soundSynthesizer.unlock()
      try {
        mainCanvas.setPointerCapture(e.pointerId)
      } catch (_e) {}
      activePointersMap.set(e.pointerId, {
        x: e.clientX,
        y: e.clientY,
        x0: e.clientX,
        y0: e.clientY,
        t0: performance.now(),
        orbit: false,
      })
      if (activePointersMap.size === 2) {
        primaryPointerId = null
        const [v_1312, v_1313] = [...activePointersMap.values()]
        secondaryPointerId = {
          d: Math.hypot(v_1312.x - v_1313.x, v_1312.y - v_1313.y),
          mx: (v_1312.x + v_1313.x) / 2,
          my: (v_1312.y + v_1313.y) / 2,
          dist: cameraViewController.dist,
        }
        return
      }
      const v_1311 = activePointersMap.get(e.pointerId)
      if (!v_1311) return
      if (appGlobalState.mode === 'water' && e.button === 0) {
        const v_1314 = raycastSurfacePick(e.clientX, e.clientY)
        if (v_1314) {
          primaryPointerId = {
            id: e.pointerId,
            x: e.clientX,
            y: e.clientY,
            acc: -0.14,
            pending: v_1314,
            age: 0,
          }
        } else {
          v_1311.orbit = true
        }
      } else if (e.button === 1) {
        v_1311.pan = true
      } else {
        v_1311.orbit = true
      }
    })
    mainCanvas.addEventListener('mousedown', (e: MouseEvent) => {
      if (e.button === 1) {
        e.preventDefault()
      }
    })
    mainCanvas.addEventListener('pointermove', (e: PointerEvent) => {
      const v_1315 = activePointersMap.get(e.pointerId)
      if (!v_1315) {
        return
      }
      const v_1316 = e.clientX - v_1315.x
      const v_1317 = e.clientY - v_1315.y
      v_1315.x = e.clientX
      v_1315.y = e.clientY
      if (activePointersMap.size >= 2 && secondaryPointerId) {
        const [v_1318, v_1319] = [...activePointersMap.values()]
        const v_1320 = Math.hypot(v_1318.x - v_1319.x, v_1318.y - v_1319.y)
        const v_1321 = (v_1318.x + v_1319.x) / 2
        const v_1322 = (v_1318.y + v_1319.y) / 2
        cameraViewController.dist = THREE.MathUtils.clamp(
          (secondaryPointerId.dist * secondaryPointerId.d) / Math.max(v_1320, 1),
          CAMERA_MIN_DISTANCE,
          CAMERA_MAX_DISTANCE,
        )
        handlePointerMove(v_1321 - secondaryPointerId.mx, v_1322 - secondaryPointerId.my)
        secondaryPointerId.mx = v_1321
        secondaryPointerId.my = v_1322
        return
      }
      if (primaryPointerId && primaryPointerId.id === e.pointerId) {
        primaryPointerId.x = e.clientX
        primaryPointerId.y = e.clientY
        return
      }
      if (v_1315.pan) {
        handlePointerMove(v_1316, v_1317)
      } else if (v_1315.orbit) {
        handlePointerDown(v_1316, v_1317)
      }
    })
    const v_1310 = (e: PointerEvent) => {
      const v_1323 = activePointersMap.get(e.pointerId)
      activePointersMap.delete(e.pointerId)
      if (primaryPointerId && primaryPointerId.id === e.pointerId) {
        if (primaryPointerId.pending && activePointersMap.size === 0) {
          pourWaterSplashAt(primaryPointerId.pending)
        }
        primaryPointerId = null
      }
      if (activePointersMap.size < 2) {
        secondaryPointerId = null
      }
      if (
        v_1323 &&
        appGlobalState.mode === 'view' &&
        e.type === 'pointerup' &&
        Math.hypot(v_1323.x - v_1323.x0, v_1323.y - v_1323.y0) < 6 &&
        performance.now() - v_1323.t0 < 350
      ) {
        const v_1324 = raycastSurfacePick(v_1323.x, v_1323.y)
        if (v_1324) {
          cameraViewController.target.set(v_1324.x, v_1324.y, v_1324.z)
          cameraViewController.dist = Math.min(cameraViewController.dist, 0.65)
          handlePointerUp()
        }
      }
    }
    mainCanvas.addEventListener('pointerup', v_1310)
    mainCanvas.addEventListener('pointercancel', v_1310)
    mainCanvas.addEventListener('contextmenu', (e: MouseEvent) => e.preventDefault())
    mainCanvas.addEventListener(
      'wheel',
      (e: WheelEvent) => {
        e.preventDefault()
        handlePointerWheel(Math.exp(e.deltaY * 0.0012), e.deltaY < 0 ? raycastSurfacePick(e.clientX, e.clientY) : null)
      },
      {
        passive: false,
      },
    )
  }
  let uiInteractionTimestamp: ReturnType<typeof setTimeout> | number = 0
  function buildWardrobeDrawerUI(text: string, durationMs = 3200) {
    const v_1325 = $query('#hint')
    v_1325.textContent = text
    v_1325.classList.remove('hide')
    clearTimeout(uiInteractionTimestamp)
    if (durationMs) {
      uiInteractionTimestamp = window.setTimeout(() => v_1325.classList.add('hide'), durationMs)
    }
  }
  function buildScenePickerDrawerUI() {
    if (appGlobalState.splashes === 1) {
      setTimeout(() => $query('#hint').classList.add('hide'), 1600)
    }
  }
  function createDrawerTabContent(mode: string, notify = true) {
    appGlobalState.mode = mode
    rootEl.classList.toggle('view-mode', mode === 'view')
    $query('#modeWater').setAttribute('aria-checked', String(mode === 'water'))
    $query('#modeView').setAttribute('aria-checked', String(mode === 'view'))
    mainCanvas.style.cursor = mode === 'view' ? 'grab' : 'crosshair'
    if (notify) {
      buildWardrobeDrawerUI(
        mode === 'view' ? '视角模式：拖动旋转 · 双指或滚轮缩放 · 轻点放大' : '泼水模式：点丝袜泼水 · 按住拖动连续浇',
      )
    }
  }
  function toggleDrawerPanel(name: string | null) {
    const v_1326 = rootEl.classList
    if (layoutState.roomy) {
      if (name === 'mat' || name === 'scene') {
        v_1326.toggle(`${name}-open`)
      }
      v_1326.toggle('about-open', name === 'about')
    } else {
      for (const v_1327 of ['mat', 'scene', 'about']) {
        v_1326.toggle(`${v_1327}-open`, v_1327 === name)
      }
    }
    closeAllDrawerPanels()
  }
  const isDrawerPanelOpen = (name: string): boolean => rootEl.classList.contains(`${name}-open`)
  const toggleOrOpenDrawer = (name: string) =>
    toggleDrawerPanel(layoutState.roomy || !isDrawerPanelOpen(name) ? name : null)
  function closeAllDrawerPanels() {
    const v_1328 = rootEl.classList
    v_1328.toggle('sheet-open', v_1328.contains('mat-open') || v_1328.contains('scene-open'))
    $query('#matBtn').setAttribute('aria-pressed', String(v_1328.contains('mat-open')))
    $query('#sceneBtn').setAttribute('aria-pressed', String(v_1328.contains('scene-open')))
    $query('#aboutBtn').setAttribute('aria-expanded', String(v_1328.contains('about-open')))
    $query('#about').setAttribute('aria-hidden', String(!v_1328.contains('about-open')))
    refreshActiveDrawerLayout()
    renderNextThumbnailJob()
  }
  let wardrobeDrawerPanel: WardrobeUIHandle | null = null
  function updateResponsiveLayout() {
    const v_1329 = rootEl.classList
    const v_1330 = layoutState.roomy
    layoutState.wide = mediaQueryWide.matches
    layoutState.roomy = layoutState.wide && mediaQueryRoomy.matches
    v_1329.toggle('wide', layoutState.wide)
    v_1329.toggle('short', layoutState.wide && innerHeight < 560)
    v_1329.toggle('roomy', layoutState.roomy)
    v_1329.toggle('fine', mediaQueryFinePointer.matches)
    if (layoutState.roomy && !v_1330) {
      v_1329.add('mat-open', 'scene-open')
      v_1329.remove('about-open')
      closeAllDrawerPanels()
    } else if (!layoutState.roomy && v_1330) {
      toggleDrawerPanel(null)
    } else {
      refreshActiveDrawerLayout()
    }
  }
  function refreshActiveDrawerLayout() {
    const v_1331 = rootEl.classList
    let v_1332 = 0
    let v_1333 = 0
    if (layoutState.wide) {
      const v_1335 = $query('.dock')
      const v_1336 = v_1331.contains('mat-open')
        ? $query('#materials')
        : v_1331.contains('scene-open')
          ? $query('#scenes')
          : null
      v_1332 = v_1335.offsetLeft + v_1335.offsetWidth + 10
      if (v_1336) {
        v_1333 = innerWidth - (layoutState.roomy ? $query('.side') : v_1336).offsetLeft + 10
      }
    }
    layoutState.insetL = v_1332
    layoutState.insetR = v_1333
    const v_1334 = rootEl.style
    v_1334.setProperty('--inset-l', `${v_1332}px`)
    v_1334.setProperty('--stage-x', layoutState.wide ? `${v_1332 + (innerWidth - v_1333 - v_1332) / 2}px` : '50%')
  }
  const thumbnailRenderQueue: ThumbnailRenderJob[] = []
  const thumbnailRenderCache: Record<string, string> = {
    presets: '',
    scenes: '',
  }
  const thumbnailCamera = new THREE.PerspectiveCamera(30, 180 / 240, 0.02, 12)
  let thumbnailLightGroup: THREE.WebGLRenderTarget | null = null
  let thumbnailCanvasStocking: THREE.WebGLRenderTarget | null = null
  let thumbnailCanvasLeg: Uint8Array | null = null
  function processThumbnailQueue(p_558: 'presets' | 'scenes') {
    if (!wardrobeDrawerPanel || !scenePickerDrawerPanel || activeOutfitSwatch) {
      return
    }
    const wardrobe = wardrobeDrawerPanel
    const scenePicker = scenePickerDrawerPanel
    const v_1337 =
      p_558 === 'presets'
        ? bodyPosingController.name
        : [bodyPosingController.name, appGlobalState.backdrop, JSON.stringify(currentOutfitState.legs)].join('|')
    if (thumbnailRenderCache[p_558] !== v_1337) {
      thumbnailRenderCache[p_558] = v_1337
      for (let v_1338 = thumbnailRenderQueue.length - 1; v_1338 >= 0; v_1338--) {
        if (thumbnailRenderQueue[v_1338].kind === p_558) {
          thumbnailRenderQueue.splice(v_1338, 1)
        }
      }
      if (p_558 === 'presets') {
        for (let p_560 = 0; p_560 < OUTFIT_PRESETS_LIST.length; p_560++) {
          const p_559 = OUTFIT_PRESETS_LIST[p_560]
          thumbnailRenderQueue.push({
            kind: p_558,
            canvas: wardrobe.presetCanvases[p_560],
            legs: p_559.legs || [p_559.both, p_559.both],
          })
        }
      } else {
        for (const v_1339 of SCENE_NAMES_LIST) {
          lookMaterialManager.warmScene(v_1339, mainCamera).then(() => {
            if (thumbnailRenderCache.scenes === v_1337) {
              thumbnailRenderQueue.push({
                kind: p_558,
                canvas: scenePicker.canvases[v_1339],
                scene: v_1339,
              })
            }
          })
        }
      }
    }
  }
  function renderNextThumbnailJob() {
    if (isDrawerPanelOpen('scene')) {
      processThumbnailQueue('scenes')
    }
    if (isDrawerPanelOpen('mat') && wardrobeDrawerPanel && wardrobeDrawerPanel.tab === 'preset') {
      processThumbnailQueue('presets')
    }
  }
  function drawThumbnailToTargetElement(p_561: ThumbnailRenderJob | undefined) {
    if (!p_561) {
      return
    }
    adjustDPRForPerformance(0.8)
    const v_1340 = 180
    const v_1341 = 240
    if (!thumbnailLightGroup || !thumbnailCanvasStocking || !thumbnailCanvasLeg) {
      thumbnailLightGroup = new THREE.WebGLRenderTarget(v_1340, v_1341, {
        type: THREE.HalfFloatType,
        samples: 4,
      })
      thumbnailLightGroup.depthTexture = new THREE.DepthTexture(v_1340, v_1341, THREE.UnsignedIntType)
      thumbnailCanvasStocking = new THREE.WebGLRenderTarget(v_1340, v_1341)
      thumbnailCanvasLeg = new Uint8Array(v_1340 * v_1341 * 4)
    }
    const canvasLegBuffer = thumbnailCanvasLeg
    const v_1342 = lookMaterialManager.uniforms.bg
    const v_1343 = lookMaterialManager.uniforms.floor
    const v_1344 = lookMaterialManager.uniforms.fabric
    const v_1345 = {
      scene: appGlobalState.scene,
      vx: lookMaterialManager.viewport.x,
      vy: lookMaterialManager.viewport.y,
      line: lookMaterialManager.lineWidth.value,
      pix: v_1342.Y16.value,
      focus: v_1342.YG.value,
      fade: v_1342.YD.value,
      puddle: v_1343.Y1a.value,
      wet: v_1344.Y1M.value,
    }
    if (p_561.scene && p_561.scene !== v_1345.scene) {
      lookMaterialManager.setScene(p_561.scene)
    }
    if (p_561.legs) {
      for (let v_1355 = 0; v_1355 < 2; v_1355++) {
        updateUIForOutfitChange(v_1355, createOutfitConfig(p_561.legs[v_1355] ?? {}))
      }
    }
    const v_1346 = 0.62
    const v_1347 = 0.1
    const v_1348 = bodyPosingController.solo ? 2.02 : 2.18
    const v_1349 = DEFAULT_CAMERA_VIEW.target
    const v_1350 = Math.cos(v_1347)
    thumbnailCamera.position.set(
      v_1349.x + Math.sin(v_1346) * v_1350 * v_1348,
      v_1349.y + Math.sin(v_1347) * v_1348,
      v_1349.z + Math.cos(v_1346) * v_1350 * v_1348,
    )
    thumbnailCamera.lookAt(v_1349)
    thumbnailCamera.updateMatrixWorld()
    lookMaterialManager.viewport.set(v_1340, v_1341)
    lookMaterialManager.lineWidth.value = 0.75
    v_1342.Y16.value = (Math.tan(THREE.MathUtils.degToRad(15)) * 2) / v_1341
    v_1342.YG.value = v_1348
    v_1342.YD.value = 0
    const v_1351 = v_1343.Y10.value
    v_1343.Y10.value = 0
    v_1343.Y1a.value = lookMaterialManager.blank
    v_1344.Y1M.value = lookMaterialManager.blank
    lookMaterialManager.aimLights(v_1346, v_1347)
    lookMaterialManager.bakeShadow(false)
    lookMaterialManager.setOrder(executeRaycastWaterPouring(thumbnailCamera.position))
    webglRenderer.setRenderTarget(thumbnailLightGroup)
    webglRenderer.clear()
    webglRenderer.render(lookMaterialManager.scene, thumbnailCamera)
    webglRenderer.setRenderTarget(thumbnailCanvasStocking)
    webglRenderer.clear()
    lookMaterialManager.blit(thumbnailLightGroup.texture, thumbnailLightGroup.depthTexture)
    webglRenderer.readRenderTargetPixels(thumbnailCanvasStocking, 0, 0, v_1340, v_1341, canvasLegBuffer)
    webglRenderer.setRenderTarget(null)
    if (p_561.scene && p_561.scene !== v_1345.scene) {
      lookMaterialManager.setScene(v_1345.scene)
    } else {
      v_1343.Y10.value = v_1351
    }
    if (p_561.legs) {
      for (let v_1356 = 0; v_1356 < 2; v_1356++) {
        updateUIForOutfitChange(v_1356, currentOutfitState.legs[v_1356])
      }
    }
    lookMaterialManager.viewport.set(v_1345.vx, v_1345.vy)
    lookMaterialManager.lineWidth.value = v_1345.line
    v_1342.Y16.value = v_1345.pix
    v_1342.YG.value = v_1345.focus
    v_1342.YD.value = v_1345.fade
    v_1343.Y1a.value = v_1345.puddle
    v_1344.Y1M.value = v_1345.wet
    lookMaterialManager.aimLights(cameraViewController.cur.yaw, cameraViewController.cur.pitch)
    lookMaterialManager.bakeShadow(false)
    const v_1352 = p_561.canvas.getContext('2d')
    if (v_1352 && thumbnailCanvasLeg) {
      const v_1353 = v_1352.createImageData(v_1340, v_1341)
      const v_1354 = v_1340 * 4
      for (let v_1357 = 0; v_1357 < v_1341; v_1357++) {
        v_1353.data.set(
          thumbnailCanvasLeg.subarray((v_1341 - 1 - v_1357) * v_1354, (v_1341 - v_1357) * v_1354),
          v_1357 * v_1354,
        )
      }
      v_1352.putImageData(v_1353, 0, 0)
    }
  }
  function serializeCurrentLook() {
    return {
      pose: bodyPosingController.name,
      scene: appGlobalState.scene,
      backdrop: appGlobalState.backdrop,
      legs: currentOutfitState.legs,
    }
  }
  function deserializeAndApplyLook(p_562: LookSpecification) {
    if (p_562.pose) {
      switchLegPose(p_562.pose, {
        instant: true,
      })
    }
    applyOutfitPreset({
      name: 'preset',
      legs: p_562.legs,
    })
    if (p_562.backdrop) {
      switchBackdropColor(p_562.backdrop)
    }
    if (p_562.scene) {
      switchScene(p_562.scene, {
        instant: true,
      })
    }
  }
  function copyShareUrlToClipboard() {
    const v_1358 = createShareUrlFromLook(serializeCurrentLook())
    const v_1359 = () => buildWardrobeDrawerUI('链接已复制 · 别人打开就是这一双、这个姿势和场景', 3400)
    const v_1360 = () => {
      let v_1361 = $query('#copybox')
      if (!v_1361) {
        v_1361 = document.createElement('div')
        v_1361.id = 'copybox'
        v_1361.className = 'copybox'
        const v_1363 = document.createElement('span')
        const v_1364 = document.createElement('input')
        const v_1365 = document.createElement('button')
        v_1363.textContent = '复制下面的链接，别人打开就是这一双、这个姿势和场景：'
        v_1364.readOnly = true
        v_1365.className = 'pill'
        v_1365.textContent = '好'
        v_1365.onclick = () => {
          v_1361.hidden = true
        }
        v_1361.append(v_1363, v_1364, v_1365)
        rootEl.append(v_1361)
      }
      const v_1362 = v_1361.querySelector('input')
      if (!v_1362) {
        return
      }
      v_1362.value = v_1358
      v_1361.hidden = false
      v_1362.focus()
      v_1362.select()
    }
    try {
      navigator.clipboard.writeText(v_1358).then(v_1359, v_1360)
    } catch (_e) {
      v_1360()
    }
  }
  let pendingScreenshotFlag = false
  function showToastNotification(visible: boolean) {
    rootEl.classList.toggle('photo-open', visible)
    $query('#photo').setAttribute('aria-hidden', String(!visible))
  }
  function hideToastNotification() {
    const v_1366 = mainCanvas.width
    const v_1367 = mainCanvas.height
    const v_1368 = document.createElement('canvas')
    v_1368.width = v_1366
    v_1368.height = v_1367
    const v_1369 = v_1368.getContext('2d')
    if (!v_1369) {
      return
    }
    v_1369.drawImage(mainCanvas, 0, 0)
    const v_1370 = Math.min(v_1366, v_1367) / 720
    const v_1371 = Math.round(v_1370 * 26)
    const v_1372 = rootEl.classList.contains('dim')
    v_1369.textBaseline = 'alphabetic'
    v_1369.fillStyle = v_1372 ? 'rgba(255, 255, 255, 0.92)' : 'rgba(47, 40, 56, 0.86)'
    v_1369.font = `${Math.round(v_1370 * 34)}px "ZCOOL XiaoWei", "Songti SC", "STSong", "SimSun", serif`
    v_1369.fillText('雨丝', v_1371, v_1367 - v_1371 - Math.round(v_1370 * 20))
    v_1369.fillStyle = v_1372 ? 'rgba(255, 255, 255, 0.74)' : 'rgba(92, 82, 108, 0.82)'
    v_1369.font = `${Math.round(v_1370 * 13)}px system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif`
    v_1369.fillText('WET DENIER LAB  ·  HULITOOL', v_1371, v_1367 - v_1371)
    const v_1373 = v_1368.toDataURL('image/jpeg', 0.93)
    ;($query('#photoImg') as HTMLImageElement).src = v_1373
    ;($query('#photoSave') as HTMLAnchorElement).href = v_1373
    const v_1374 = typeof (window as unknown as { claude?: unknown }).claude !== 'undefined'
    $query('#photoSave').hidden = v_1374
    $query('#photoTip').textContent = isMobileOrCoarsePointer
      ? '长按图片可以保存'
      : v_1374
        ? '在图片上点右键，选「图片另存为」'
        : '点「保存图片」下载，或在图片上点右键另存为'
    showToastNotification(true)
    triggerSplashCircle(12)
  }
  function bindGlobalUserEvents() {
    bindPointerRaycastInteractions()
    for (const v_1375 of ['pointerup', 'touchend', 'click', 'keydown']) {
      addEventListener(v_1375, () => soundSynthesizer.unlock(), {
        capture: true,
        passive: true,
        signal,
      })
    }
    createDrawerTabContent('water', false)
    buildWardrobeDrawerUI('点丝袜任意位置泼水 · 按住拖动连续浇', 0)
    $query('#modeWater').onclick = () => {
      if (appGlobalState.mode !== 'water') {
        createDrawerTabContent('water')
      }
    }
    $query('#modeView').onclick = () => {
      if (appGlobalState.mode !== 'view') {
        createDrawerTabContent('view')
      }
    }
    $query('#aboutBtn').onclick = () => toggleDrawerPanel(isDrawerPanelOpen('about') ? null : 'about')
    $query('#aboutClose').onclick = () => toggleDrawerPanel(null)
    addEventListener(
      'click',
      (p_564: MouseEvent) => {
        const v_1376 = document.activeElement
        if (p_564.detail > 0 && v_1376 && (v_1376 as HTMLElement).tagName === 'BUTTON') {
          ;(v_1376 as HTMLElement).blur()
        }
      },
      { capture: true, signal },
    )
    addEventListener(
      'keydown',
      (p_565: KeyboardEvent) => {
        if (p_565.key === 'Escape') {
          toggleDrawerPanel(null)
          showToastNotification(false)
          const v_1380 = $query('#copybox')
          if (v_1380) {
            v_1380.hidden = true
          }
          return
        }
        const v_1377 = (p_565.target as HTMLElement).tagName
        if (
          p_565.ctrlKey ||
          p_565.metaKey ||
          p_565.altKey ||
          v_1377 === 'INPUT' ||
          v_1377 === 'TEXTAREA' ||
          v_1377 === 'SELECT' ||
          isDrawerPanelOpen('photo')
        ) {
          return
        }
        const v_1378 = p_565.key.length === 1 ? p_565.key.toLowerCase() : p_565.key
        const v_1379 = '1234567'.indexOf(v_1378)
        if (v_1378 !== ' ' || v_1377 !== 'BUTTON') {
          animationElapsedTime = 0
          if (v_1378 === ' ') {
            p_565.preventDefault()
            triggerBucketPour()
          } else if (v_1379 >= 0 && POSE_NAMES_LIST[v_1379]) {
            switchLegPose(POSE_NAMES_LIST[v_1379])
          } else if (v_1378 === 'r') {
            soundSynthesizer.unlock()
            toggleRainFlow(!appGlobalState.rain)
          } else if (v_1378 === 's') {
            $query('#slowBtn').click()
          } else if (v_1378 === 'd') {
            triggerDryWipe()
          } else if (v_1378 === 'p') {
            pendingScreenshotFlag = true
          } else if (v_1378 === 'v') {
            createDrawerTabContent(appGlobalState.mode === 'water' ? 'view' : 'water')
          } else if (v_1378 === 'c') {
            toggleOrOpenDrawer('scene')
          } else if (v_1378 === 'w') {
            toggleOrOpenDrawer('mat')
          } else if (v_1378 === 'ArrowLeft' || v_1378 === 'ArrowRight') {
            p_565.preventDefault()
            handlePointerDown(v_1378 === 'ArrowLeft' ? 14 : -14, 0)
          } else if (v_1378 === 'ArrowUp' || v_1378 === 'ArrowDown') {
            p_565.preventDefault()
            handlePointerDown(0, v_1378 === 'ArrowUp' ? 16 : -16)
          } else if (v_1378 === '+' || v_1378 === '=') {
            handlePointerWheel(1 / 1.2)
          } else if (v_1378 === '-') {
            handlePointerWheel(1.2)
          } else if (v_1378 === 'Home' || v_1378 === '0') {
            updateCameraTarget()
          }
        }
      },
      { signal },
    )
    $query('#bucketBtn').onclick = triggerBucketPour
    $query('#dryBtn').onclick = triggerDryWipe
    $query('#rainBtn').onclick = () => {
      soundSynthesizer.unlock()
      toggleRainFlow(!appGlobalState.rain)
    }
    $query('#slowBtn').onclick = () => {
      appGlobalState.slow = !appGlobalState.slow
      $query('#slowBtn').setAttribute('aria-pressed', String(appGlobalState.slow))
      if (appGlobalState.slow) {
        buildWardrobeDrawerUI('慢动作 0.2× · 再泼一次看看水花', 2600)
      }
    }
    $query('#matBtn').onclick = () => toggleOrOpenDrawer('mat')
    $query('#sceneBtn').onclick = () => toggleOrOpenDrawer('scene')
    $query('#sound').onclick = () => {
      soundSynthesizer.unlock()
      const v_1381 = $query('#sound').getAttribute('aria-pressed') !== 'true'
      $query('#sound').setAttribute('aria-pressed', String(v_1381))
      soundSynthesizer.setEnabled(v_1381)
    }
    $query('#zoomIn').onclick = () => handlePointerWheel(1 / 1.25)
    $query('#zoomOut').onclick = () => handlePointerWheel(1.25)
    $query('#viewReset').onclick = updateCameraTarget
    scenePickerDrawerPanel = createRadioPillGroup($query('#scenes'), {
      scene: switchScene,
      backdrop: switchBackdropColor,
      sceneName: () => appGlobalState.scene,
      backdropName: () => appGlobalState.backdrop,
    })
    wardrobeDrawerPanel = createRangeSlider($query('#materials'), {
      pose: switchLegPose,
      wear: wearOutfitOption,
      random: applyRandomOutfit,
      target: refreshOutfitCustomSwatches,
      preset: (p_566: number) => applyOutfitPreset(OUTFIT_PRESETS_LIST[p_566]),
      preview: highlightSelectedSwatch,
      share: copyShareUrlToClipboard,
      tabShown: renderNextThumbnailJob,
      spec: () => currentOutfitState.legs[currentOutfitState.target === 1 && !bodyPosingController.solo ? 1 : 0],

      solo: () => bodyPosingController.solo,
      poseName: () => bodyPosingController.name,
      targetLeg: () => currentOutfitState.target,
    })
    $query('#photoBtn').onclick = () => {
      pendingScreenshotFlag = true
    }
    $query('#photoClose').onclick = () => showToastNotification(false)
    $query('#photoShare').onclick = copyShareUrlToClipboard
    $query('#photo').addEventListener('click', (p_567: MouseEvent) => {
      if (p_567.target === p_567.currentTarget) {
        showToastNotification(false)
      }
    })
    mainCanvas.addEventListener('pointerdown', () => {
      if (isDrawerPanelOpen('about')) {
        toggleDrawerPanel(null)
      }
    })
  }
  let lastFrameTimeMs = performance.now()
  let animationElapsedTime = 0
  let waterSplashAudioCooldown = 0
  let isPointerDownFlag = false
  let currentCameraOrbitVelocityX = 0
  let currentCameraOrbitVelocityY = 0
  const tempCameraOffsetVec3 = new THREE.Vector3()
  function calculateAudioPanFromPosition(p_568: number, p_569: number, p_570: number): number {
    tempCameraOffsetVec3.set(p_568, p_569, p_570).project(mainCamera)
    if (Number.isFinite(tempCameraOffsetVec3.x)) {
      return THREE.MathUtils.clamp(tempCameraOffsetVec3.x * 0.75, -0.75, 0.75)
    }
    return 0
  }
  const frameRateStatsTracker = {
    t: 0,
    frames: 0,
    steps: 0,
    hold: 3,
  }
  function adjustDPRForPerformance(p_571: number) {
    frameRateStatsTracker.hold = Math.max(frameRateStatsTracker.hold, p_571)
    frameRateStatsTracker.t = 0
    frameRateStatsTracker.frames = 0
  }
  function applyQualitySettingsPreset(p_572: number) {
    if (frameRateStatsTracker.steps >= 3 || document.hidden) {
      return
    }
    if (frameRateStatsTracker.hold > 0 || bodyPosingController.moving) {
      frameRateStatsTracker.hold -= p_572
      frameRateStatsTracker.t = 0
      frameRateStatsTracker.frames = 0
      return
    }
    frameRateStatsTracker.t += p_572
    frameRateStatsTracker.frames++
    if (frameRateStatsTracker.t < 2.5) {
      return
    }
    const v_1382 = frameRateStatsTracker.frames / frameRateStatsTracker.t
    frameRateStatsTracker.t = 0
    frameRateStatsTracker.frames = 0
    if (!(v_1382 >= 42)) {
      frameRateStatsTracker.steps++
      if (frameRateStatsTracker.steps === 2) {
        lookMaterialManager.setMirror(false)
      } else {
        renderResolutionScale *= 0.66
        handleResize()
      }
    }
  }
  function benchmarkRenderPerformance() {
    const v_1383 = cameraViewController.cur
    return (
      activePointersMap.size === 0 &&
      !primaryPointerId &&
      !bodyPosingController.moving &&
      !appGlobalState.rain &&
      waterSplashAudioCooldown <= 0 &&
      waterSimulationSystem.drops.length === 0 &&
      !waterSimulationSystem.sliding &&
      (animationElapsedTime < 9 || prefersReducedMotion.matches || isDrawerOpenAndNotRoomy()) &&
      Math.abs(cameraViewController.yaw - v_1383.yaw) < 0.001 &&
      Math.abs(cameraViewController.pitch - v_1383.pitch) < 0.001 &&
      Math.abs(cameraViewController.dist - v_1383.dist) < 0.001 &&
      v_1383.target.distanceToSquared(cameraViewController.target) < 1e-7 &&
      Math.abs(pointerDeltaY - pointerDeltaX) < 0.003 &&
      pointerLastX === pointerLastY &&
      thumbnailRenderQueue.length === 0
    )
  }
  const isDrawerOpenAndNotRoomy = () => !layoutState.roomy && rootEl.classList.contains('sheet-open')
  function executeRaycastWaterPouring(p_573: THREE.Vector3 = mainCamera.position): number {
    if (bodyPosingController.awayNow[0] > 0 || bodyPosingController.awayNow[1] > 0) {
      if (bodyPosingController.awayNow[0] > bodyPosingController.awayNow[1]) {
        return 0
      }
      return 1
    }
    const v_1384 = bodyPosingController.legs[0].axis[0]
    const v_1385 = bodyPosingController.legs[1].axis[0]
    if (
      Math.hypot(p_573.x - v_1384[0], p_573.y - v_1384[1], p_573.z - v_1384[2]) <=
      Math.hypot(p_573.x - v_1385[0], p_573.y - v_1385[1], p_573.z - v_1385[2])
    ) {
      return 0
    }
    return 1
  }
  window.addEventListener(
    'pointerdown',
    () => {
      animationElapsedTime = 0
    },
    { capture: true, signal },
  )
  window.addEventListener(
    'wheel',
    () => {
      animationElapsedTime = 0
    },
    { capture: true, signal },
  )
  let lastWaterPourTimestamp = 0
  let isDryWipeAnimating = false
  function animationRenderLoop(p_574: number) {
    if (disposed) {
      return
    }
    rafId = requestAnimationFrame(animationRenderLoop)
    if (isMobileOrCoarsePointer) {
      isDryWipeAnimating = benchmarkRenderPerformance()
      if (p_574 - lastWaterPourTimestamp < (isDryWipeAnimating ? 30 : 10.5)) {
        return
      }
    }
    lastWaterPourTimestamp = p_574
    stepSimulation(p_574)
  }
  function stepSimulation(p_575: number, p_576?: number) {
    const v_1386 = p_576 === undefined ? Math.min(0.05, (p_575 - lastFrameTimeMs) / 1000) : p_576
    lastFrameTimeMs = p_575
    const v_1387 = v_1386 * (appGlobalState.slow ? 0.2 : 1)
    animateCameraTo(v_1386)
    lookMaterialManager.aimLights(cameraViewController.cur.yaw, cameraViewController.cur.pitch)
    lookMaterialManager.uniforms.floor.YD.value = THREE.MathUtils.smoothstep(0.04 - mainCamera.position.y, 0, 0.04)
    resetPointerRaycastTarget()
    const v_1388 = bodyPosingController.update(v_1386)
    if (v_1388 === 'moving' || v_1388 === 'settled') {
      wetmapBufferManager.bake(v_1388 === 'settled')
    }
    isPointerDownFlag = !isPointerDownFlag
    if (
      thumbnailRenderQueue.length &&
      !v_1388 &&
      !bodyPosingController.moving &&
      bodyPosingController.awayNow[0] === 0 &&
      bodyPosingController.awayNow[1] === 0 &&
      !activeOutfitSwatch &&
      (!isMobileOrCoarsePointer || isPointerDownFlag)
    ) {
      drawThumbnailToTargetElement(thumbnailRenderQueue.shift())
    } else {
      currentCameraOrbitVelocityY++
      if (currentCameraOrbitVelocityY % 40 === 0) {
        renderNextThumbnailJob()
      }
    }
    if (v_1388 || !isMobileOrCoarsePointer || isPointerDownFlag) {
      lookMaterialManager.bakeShadow(!!v_1388)
    }
    lookMaterialManager.setOrder(executeRaycastWaterPouring())
    const v_1389 = lookMaterialManager.uniforms.floor.YW.value
    v_1389.y += (Math.max(0.27, bodyPosingController.front + 0.05) - v_1389.y) * (1 - Math.exp(-v_1386 * 6))
    if (primaryPointerId) {
      if (primaryPointerId.pending) {
        primaryPointerId.age += v_1386
        if (primaryPointerId.age > 0.06) {
          pourWaterSplashAt(primaryPointerId.pending)
          primaryPointerId.pending = null
        }
      } else {
        primaryPointerId.acc += v_1386
        if (primaryPointerId.acc > 0.045) {
          primaryPointerId.acc = 0
          const v_1392 = raycastSurfacePick(primaryPointerId.x, primaryPointerId.y)
          if (v_1392) {
            triggerSplashSoundEffect(v_1392)
          }
        }
      }
    }
    animationElapsedTime += v_1386
    if (prefersReducedMotion.matches) {
      waterSplashAudioCooldown = 0
    } else if (animationElapsedTime > 9 && activePointersMap.size === 0 && !isDrawerOpenAndNotRoomy()) {
      cameraViewController.yaw += v_1386 * 0.12 * Math.min(1, (animationElapsedTime - 9) / 3)
    }
    if (waterSplashAudioCooldown > 0) {
      waterSplashAudioCooldown = Math.max(0, waterSplashAudioCooldown - v_1386)
      const v_1393 = waterSplashAudioCooldown * 0.006
      mainCamera.position.x += (Math.random() - 0.5) * v_1393
      mainCamera.position.y += (Math.random() - 0.5) * v_1393
      mainCamera.updateMatrixWorld()
    }
    if (!isDryWipeAnimating) {
      applyQualitySettingsPreset(v_1386)
    }
    if (bucketPourCooldown > 0) {
      bucketPourCooldown -= v_1386
      if (bucketPourCooldown <= 0) {
        wetmapBufferManager.updateMat.uniforms.Yn.value = 1 / 70
      }
    }
    triggerInitialSplash()
    waterSimulationSystem.update(v_1387)
    currentCameraOrbitVelocityX += v_1387
    if (!isMobileOrCoarsePointer || isPointerDownFlag) {
      wetmapBufferManager.update(currentCameraOrbitVelocityX)
      currentCameraOrbitVelocityX = 0
    }
    lookMaterialManager.uniforms.fabric.Y1M.value = wetmapBufferManager.texture
    lookMaterialManager.uniforms.floor.Y1J.value = waterSimulationSystem.time
    lookMaterialManager.uniforms.fabric.Y1J.value = waterSimulationSystem.time
    const v_1390 = lookMaterialManager.uniforms.bg
    v_1390.Y1p.value = waterSimulationSystem.time
    v_1390.Y16.value = (Math.tan(THREE.MathUtils.degToRad(mainCamera.fov / 2)) * 2) / lookMaterialManager.viewport.y
    v_1390.YG.value = mainCamera.position.distanceTo(cameraViewController.cur.target)
    v_1390.Y1d.value += ((appGlobalState.rain ? 1 : 0) - v_1390.Y1d.value) * (1 - Math.exp(-v_1386 * 3))
    const v_1391 = waterSimulationSystem.events
    if (v_1391.impacts) {
      const v_1394 = 1 / Math.max(v_1391.energy, 1e-9)
      soundSynthesizer.splash(
        Math.min(1, v_1391.energy * 0.7),
        calculateAudioPanFromPosition(v_1391.ex * v_1394, v_1391.ey * v_1394, v_1391.ez * v_1394),
      )
    }
    if (v_1391.energy > 2.5 && !appGlobalState.slow) {
      waterSplashAudioCooldown = Math.max(waterSplashAudioCooldown, 0.22)
    }
    if (v_1391.floor) {
      soundSynthesizer.drip(Math.random(), calculateAudioPanFromPosition(v_1391.fx, 0, v_1391.fz))
    }
    v_1391.impacts = 0
    v_1391.energy = 0
    v_1391.floor = 0
    v_1391.ex = 0
    v_1391.ey = 0
    v_1391.ez = 0
    lookMaterialManager.renderMirror(mainCamera)
    webglRenderer.setRenderTarget(mainRenderTarget)
    webglRenderer.clear()
    webglRenderer.render(lookMaterialManager.scene, mainCamera)
    webglRenderer.setRenderTarget(null)
    webglRenderer.clear()
    lookMaterialManager.blit(mainRenderTarget.texture, mainRenderTarget.depthTexture)
    waterSimulationSystem.sync(
      mainCamera,
      mainRenderTarget.texture,
      lookMaterialManager.viewport,
      lookMaterialManager.uniforms.light.YM.value,
    )
    webglRenderer.render(waterSimulationSystem.scene, mainCamera)
    if (pendingScreenshotFlag) {
      pendingScreenshotFlag = false
      hideToastNotification()
    }
    if (capturePendingPromise) {
      const { name: v_1395, done: v_1396 } = capturePendingPromise
      capturePendingPromise = null
      fetch(`/__capture?name=${v_1395}`, {
        method: 'POST',
        body: mainCanvas.toDataURL('image/png'),
      }).then(v_1396, v_1396)
    }
  }
  let capturePendingPromise: CapturePendingRecord | null = null
  if (!IS_PRODUCTION) {
    window.__capture = (p_577 = 'cap') =>
      new Promise((p_578) => {
        capturePendingPromise = {
          name: p_577,
          done: p_578,
        }
      })
    window.__advance = (p_579: number, p_580 = 60) => {
      for (let v_1397 = 0, v_1398 = Math.round(p_579 * p_580); v_1397 < v_1398; v_1397++) {
        stepSimulation(performance.now(), 1 / p_580)
      }
    }
    window.__shot = (p_581 = 'cap') => {
      stepSimulation(performance.now(), 1 / 60)
      return fetch(`/__capture?name=${p_581}`, {
        method: 'POST',
        body: mainCanvas.toDataURL('image/png'),
      })
    }
  }
  bootstrapApplication().catch((p_582: unknown) => {
    if (disposed) {
      return
    }
    console.error(p_582)
    const msg = p_582 instanceof Error ? p_582.message : String(p_582)
    $query('#loading').innerHTML = `三维画面启动失败：${msg}<br>请用最新版 Chrome / Safari / Edge 打开`
  })
  return (): void => {
    disposed = true
    cancelAnimationFrame(rafId)
    abortController.abort()
    resizeObserver?.disconnect()
    clearTimeout(uiInteractionTimestamp)
    soundSynthesizer.ctx?.close().catch(() => {})
    mainRenderTarget.dispose()
    webglRenderer.dispose()
    delete window.__app
    delete window.__capture
    delete window.__advance
    delete window.__shot
  }
}
