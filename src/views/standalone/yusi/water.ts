// 雨丝 Wet Denier Lab — GPGPU 水波涟漪、泼水水花与雨滴粒子系统 (Water Simulation System)
import * as THREE from 'three'

const GRAVITY_CONSTANT = 9.81
const WATER_VISCOSITY = 0.0021
const MAX_SPLASH_PARTICLES = 96
const SPLASH_INITIAL_VELOCITY = 0.8
const GLSL_WATER_DROPLETS_VERT =
  '\nattribute float aR;attribute float aKind;uniform vec2 Y1L;varying vec3 Z5v,Z5z;varying float Z5A,Z5s;void main(){Z5s=aKind;mat3 Z2A=mat3(instanceMatrix);vec4 Z62=modelMatrix*instanceMatrix*vec4(position,1.0);vec4 Z5M=viewMatrix*Z62;vec3 Z61=normalize(inverse(transpose(Z2A))*normal);Z5v=normalize(mat3(viewMatrix)*Z61);Z5z=Z5M.xyz;Z5A=aR*projectionMatrix[1][1]/max(-Z5M.z,0.01)*0.5*Y1L.y;gl_Position=projectionMatrix*Z5M;}'
const GLSL_WATER_DROPLETS_FRAG =
  '\nuniform sampler2D Y1o;uniform vec2 Y1L;uniform vec3 YN;uniform vec3 Yw,Yv;uniform vec4 Y1e;varying vec3 Z5v,Z5z;varying float Z5A,Z5s;vec3 Z4r(vec3 Z12){return mix(Z12,0.82+0.18*(1.0-exp(-(Z12-0.82)/0.18)),step(0.82,Z12));}vec3 Z56(vec3 Z12){Z12=max(Z12,0.0);return mix(Z12*12.92,1.055*pow(Z12,vec3(1.0/2.4))-0.055,step(vec3(0.0031308),Z12));}void main(){vec3 Z9=normalize(Z5v);vec3 Zt=normalize(-Z5z);float Zc=clamp(dot(Z9,Zt),0.0,1.0);vec2 Z4R=gl_FragCoord.xy/Y1L;vec2 Z3n= -Z9.xy*max(Z5A,1.5)*0.95/Y1L;vec3 ZV=texture2D(Y1o,clamp(Z4R+Z3n,vec2(0.001),vec2(0.999))).rgb;vec3 Z1d=ZV*vec3(0.93,0.975,1.0)*(1.04+0.30*Zc)+vec3(0.012,0.018,0.03);vec3 Zi=reflect(-Zt,Z9);float ZY=smoothstep(0.05,0.55,Zi.y)*smoothstep(-0.9,0.2,Zi.x);vec3 Z1K=mix(Yw,Yv,ZY);float Z2=0.035+0.965*pow(1.0-Zc,4.0);Z1d=mix(Z1d,Z1K,Z2*0.8);float Z1H=smoothstep(0.45,0.05,Zc);float ZC=smoothstep(0.35,-0.55,dot(Z9,YN));Z1d=mix(Z1d,Z1d*0.28+vec3(0.02,0.035,0.07),Z1H*(0.30+0.50*ZC));float Z15=smoothstep(0.45,0.92,dot(Z9,normalize(-YN+Zt*0.8)))*smoothstep(0.15,0.6,Zc);Z1d+=vec3(0.85,0.93,1.0)*Z15*0.42;vec3 Z6=normalize(YN+Zt);float Z4g=max(dot(Z9,Z6),0.0);Z1d+=vec3(1.0)*(smoothstep(0.968,0.98,Z4g)*2.4+pow(Z4g,70.0)*0.55);if(Z5s>2.5&&Z5s<3.5)Z1d=mix(Z1d,Y1e.rgb,Y1e.a*(1.0-smoothstep(0.6,1.0,Zc)*0.5));gl_FragColor=vec4(Z56(Z4r(Z1d)),1.0);}'
const GLSL_FLOOR_RIPPLES_VERT =
  '\nuniform vec3 YO;varying vec2 Z5C,Z5t;void main(){Z5C=position.xy;vec3 ZD=normalize(instanceMatrix[0].xyz),ZE=normalize(instanceMatrix[1].xyz),Z3h=normalize(instanceMatrix[2].xyz);vec3 Z31=YO-Z3h*dot(YO,Z3h);Z5t=vec2(dot(Z31,ZD),dot(Z31,ZE));gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.0);}'
const GLSL_FLOOR_RIPPLES_FRAG =
  '\nvarying vec2 Z5C,Z5t;void main(){vec2 Z3I=Z5C*1.35;float Z2W=length(Z5t);vec2 Z2O=Z2W>1e-3?Z5t/Z2W:vec2(0.0,1.0);float Z3n=0.35+0.5*Z2W;float Z4p=1.0-smoothstep(0.55,1.2,length(Z3I+Z2O*Z3n));float Z13=1.0-smoothstep(0.0,0.38,length((Z3I+Z2O*Z3n*0.62)*vec2(1.0,1.25)));float Zu=Z4p*0.26;gl_FragColor=vec4(vec3(1.0,0.99,0.97)*Z13*0.42,Zu);}'
const GLSL_RAIN_PARTICLES_VERT =
  '\nattribute vec4 aG;attribute vec2 aPhase;uniform float Y1J;uniform vec2 Y1L;varying vec2 Z5C;varying float Z5r;void main(){Z5C=position.xy;vec4 Z5M=viewMatrix*vec4(aG.xyz,1.0);Z5M.xyz+=normalize(-Z5M.xyz)*aG.w*0.9;float Z5d=sin(Y1J*(2.2+aPhase.x)+aPhase.x*6.2831);Z5r=smoothstep(-0.1,1.0,Z5d)*aPhase.y;float Z3G=clamp(aG.w*projectionMatrix[1][1]/max(-Z5M.z,0.01)*0.5*Y1L.y*2.5,5.0,21.0)*mix(0.55,1.0,aPhase.y);vec4 Z1b=projectionMatrix*Z5M;Z1b.xy+=position.xy*Z3G*2.0/Y1L*Z1b.w;gl_Position=Z1b;}'
const GLSL_RAIN_PARTICLES_FRAG =
  '\nvarying vec2 Z5C;varying float Z5r;void main(){vec2 Z3I=Z5C;float Z1h=exp(-dot(Z3I,Z3I)*22.0);float Z3O=exp(-abs(Z3I.x)*30.0)*(1.0-smoothstep(0.0,1.0,abs(Z3I.y)))+exp(-abs(Z3I.y)*30.0)*(1.0-smoothstep(0.0,1.0,abs(Z3I.x)));vec2 Z1k=vec2(Z3I.x+Z3I.y,Z3I.x-Z3I.y)*0.7071;float Z1t=exp(-abs(Z1k.x)*44.0)*(1.0-smoothstep(0.0,0.55,abs(Z1k.y)))+exp(-abs(Z1k.y)*44.0)*(1.0-smoothstep(0.0,0.55,abs(Z1k.x)));float Zu=(Z1h*1.0+Z3O*0.6+Z1t*0.22)*Z5r;gl_FragColor=vec4(vec3(0.94,0.97,1.0)*Zu,1.0);}'
function createPingPongFBO() {
  return Math.sqrt(Math.log(Math.random() + 1e-9) * -2) * Math.cos(Math.random() * 6.2831853)
}

export interface RayHit {
  x: number
  y: number
  z: number
  nx: number
  ny: number
  nz: number
  t?: number
  leg?: number
  ry?: number
  tri?: number
  u?: number
  v?: number
  dist?: number
  side?: number
}

export interface WaterSurfaceInterface {
  raycast: (
    ox: number,
    oy: number,
    oz: number,
    dx: number,
    dy: number,
    dz: number,
    maxD?: number,
    awayLeg?: number,
  ) => RayHit | null
  closest: (x: number, y: number, z: number, maxD?: number) => RayHit | null
  inBounds: (x: number, y: number, z: number, pad?: number) => boolean
  triCount: number
  triUV: Float32Array
  legTris: number
  active: number
}

export interface WaterWetmapInterface {
  stamp: (
    x: number,
    y: number,
    z: number,
    radius: number,
    amount: number,
    hardness?: number,
    falloff?: number,
    mode?: number,
    x2?: number,
    y2?: number,
    z2?: number,
  ) => void
  clear: () => void
}

export interface WaterSimulationConfig {
  surface: WaterSurfaceInterface
  wetmap: WaterWetmapInterface
  mobile?: boolean
}

export interface DropItem {
  kind: number
  t: number
  r: number
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
  T?: number
  sx?: number
  sy?: number
  sz?: number
  tx?: number
  ty?: number
  tz?: number
  nx?: number
  ny?: number
  nz?: number
  leg?: number
  [key: string]: unknown
}

export interface BeadItem {
  x: number
  y: number
  z: number
  nx: number
  ny: number
  nz: number
  r: number
  leg: number
  age: number
  glow?: number
  life?: number
  vx: number
  vy: number
  vz: number
  pinned?: boolean
  slide?: number
  lx: number
  ly: number
  lz: number
  wob: number
  soakT: number
  [key: string]: unknown
}

export interface ThrowPoint {
  x: number
  y: number
  z: number
  nx: number
  ny: number
  nz: number
}

export interface TargetPoint {
  x: number
  y: number
  z: number
}

export interface ThrowOptions {
  count?: number
  spread?: number
  size?: number
  flight?: number
  lift?: number
  reach?: number
  delay?: number
  wait?: number
}

class WaterSimulationSystem {
  surface: WaterSurfaceInterface
  wetmap: WaterWetmapInterface
  mobile: boolean
  drops: DropItem[]
  beads: BeadItem[]
  caps: {
    drops: [number, number]
    beads: [number, number]
    glints: number
    keep: number
  }
  maxDrops: number
  maxBeads: number
  time: number
  rain: boolean
  rainAcc: number
  rainStyle: string
  rainOver: {
    x: number
    z: number
    w: number
    d: number
    rate: number
  }
  legWater: { bead: number; slip: number }[]
  events: {
    impacts: number
    energy: number
    floor: number
    ex: number
    ey: number
    ez: number
    fx: number
    fz: number
  }
  material: THREE.ShaderMaterial
  beadMesh: THREE.InstancedMesh
  dropMesh: THREE.InstancedMesh
  keyWorld: THREE.Vector3
  decalMat: THREE.ShaderMaterial
  decalMesh: THREE.InstancedMesh
  maxGlints: number
  keepGlints: number
  glintPos: THREE.InstancedBufferAttribute
  glintPhase: THREE.InstancedBufferAttribute
  glintGeo: THREE.InstancedBufferGeometry
  glintMat: THREE.ShaderMaterial
  glintMesh: THREE.Mesh
  scene: THREE.Scene
  puddle: Float32Array
  puddleBytes: Uint8Array
  puddleTex: THREE.DataTexture
  puddleCenter: [number, number]
  puddleRect: THREE.Vector4
  ripples: THREE.Vector4[]
  rippleIdx: number
  puddleTimer: number
  sliding = false
  _pudWasWet = false

  constructor({ surface: p_337, wetmap: p_338, mobile: p_339 }: WaterSimulationConfig) {
    this.surface = p_337
    this.wetmap = p_338
    this.mobile = !!p_339
    this.drops = []
    this.beads = []
    this.caps = p_339
      ? {
          drops: [560, 820],
          beads: [300, 470],
          glints: 6,
          keep: 2,
        }
      : {
          drops: [1100, 1600],
          beads: [520, 820],
          glints: 9,
          keep: 3,
        }
    this.maxDrops = this.caps.drops[1]
    this.maxBeads = this.caps.beads[1]
    this.time = 0
    this.rain = false
    this.rainAcc = 0
    this.rainStyle = 'rain'
    this.rainOver = {
      x: 0,
      z: 0.04,
      w: 0.3,
      d: 0.3,
      rate: 1,
    }
    this.legWater = [
      {
        bead: 1,
        slip: 1,
      },
      {
        bead: 1,
        slip: 1,
      },
    ]

    this.events = {
      impacts: 0,
      energy: 0,
      floor: 0,
      ex: 0,
      ey: 0,
      ez: 0,
      fx: 0,
      fz: 0,
    }
    this.material = new THREE.ShaderMaterial({
      vertexShader: GLSL_WATER_DROPLETS_VERT,
      fragmentShader: GLSL_WATER_DROPLETS_FRAG,
      uniforms: {
        Y1o: {
          value: null,
        },
        Y1L: {
          value: new THREE.Vector2(1, 1),
        },
        YN: {
          value: new THREE.Vector3(0, 1, 0),
        },
        Yw: {
          value: new THREE.Vector3(0.2, 0.19, 0.25),
        },
        Yv: {
          value: new THREE.Vector3(1.45, 1.43, 1.5),
        },
        Y1e: {
          value: new THREE.Vector4(0.42, 0.5, 0.66, 0.42),
        },
      },
    })
    const v_885 = (p_340: number, p_341: number) => {
      const v_888 = new THREE.IcosahedronGeometry(1, p_340)
      const v_889 = new THREE.InstancedMesh(v_888, this.material, p_341)
      for (const v_890 of ['aR', 'aKind']) {
        const v_891 = new THREE.InstancedBufferAttribute(new Float32Array(p_341), 1)
        v_891.setUsage(THREE.DynamicDrawUsage)
        v_888.setAttribute(v_890, v_891)
      }
      v_889.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
      v_889.count = 0
      v_889.frustumCulled = false
      return v_889
    }
    this.beadMesh = v_885(p_339 ? 2 : 3, this.maxBeads)
    this.dropMesh = v_885(p_339 ? 1 : 2, this.maxDrops)
    this.setLegCount(1)
    this.keyWorld = new THREE.Vector3(0, 1, 0)
    this.decalMat = new THREE.ShaderMaterial({
      vertexShader: GLSL_FLOOR_RIPPLES_VERT,
      fragmentShader: GLSL_FLOOR_RIPPLES_FRAG,
      uniforms: {
        YO: {
          value: this.keyWorld,
        },
      },
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -4,
      side: THREE.DoubleSide,
      blending: THREE.CustomBlending,
      blendEquation: THREE.AddEquation,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
    })
    this.decalMesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2), this.decalMat, this.maxBeads)
    this.decalMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    this.decalMesh.count = 0
    this.decalMesh.frustumCulled = false
    this.decalMesh.renderOrder = -1
    this.maxGlints = this.caps.glints
    this.keepGlints = this.caps.keep
    const v_886 = new THREE.InstancedBufferGeometry()
    const v_887 = new THREE.PlaneGeometry(2, 2)
    v_886.index = v_887.index
    v_886.setAttribute('position', v_887.attributes.position)
    this.glintPos = new THREE.InstancedBufferAttribute(new Float32Array(this.maxGlints * 2 * 4), 4)
    this.glintPhase = new THREE.InstancedBufferAttribute(new Float32Array(this.maxGlints * 2 * 2), 2)
    this.glintPos.setUsage(THREE.DynamicDrawUsage)
    this.glintPhase.setUsage(THREE.DynamicDrawUsage)
    v_886.setAttribute('aG', this.glintPos)
    v_886.setAttribute('aPhase', this.glintPhase)
    v_886.instanceCount = 0
    this.glintGeo = v_886
    this.glintMat = new THREE.ShaderMaterial({
      vertexShader: GLSL_RAIN_PARTICLES_VERT,
      fragmentShader: GLSL_RAIN_PARTICLES_FRAG,
      uniforms: {
        Y1J: {
          value: 0,
        },
        Y1L: this.material.uniforms.Y1L,
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    this.glintMesh = new THREE.Mesh(v_886, this.glintMat)
    this.glintMesh.frustumCulled = false
    this.glintMesh.renderOrder = 5
    this.scene = new THREE.Scene()
    this.scene.add(this.decalMesh, this.beadMesh, this.dropMesh, this.glintMesh)
    this.puddle = new Float32Array(MAX_SPLASH_PARTICLES * MAX_SPLASH_PARTICLES)
    this.puddleBytes = new Uint8Array(MAX_SPLASH_PARTICLES * MAX_SPLASH_PARTICLES)
    this.puddleTex = new THREE.DataTexture(
      this.puddleBytes,
      MAX_SPLASH_PARTICLES,
      MAX_SPLASH_PARTICLES,
      THREE.RedFormat,
      THREE.UnsignedByteType,
    )
    this.puddleTex.minFilter = this.puddleTex.magFilter = THREE.LinearFilter
    this.puddleTex.needsUpdate = true
    this.puddleCenter = [0, 0.03]
    this.puddleRect = new THREE.Vector4(
      this.puddleCenter[0] - SPLASH_INITIAL_VELOCITY / 2,
      this.puddleCenter[1] - SPLASH_INITIAL_VELOCITY / 2,
      SPLASH_INITIAL_VELOCITY,
      SPLASH_INITIAL_VELOCITY,
    )
    this.ripples = Array.from(
      {
        length: 16,
      },
      () => new THREE.Vector4(0, 0, -10, 0),
    )
    this.rippleIdx = 0
    this.puddleTimer = 0
  }

  throwAt(
    p_342: ThrowPoint,
    p_343: TargetPoint,
    {
      count: p_344 = 30,
      spread: p_345 = 0.016,
      size: p_346 = 1,
      flight: p_347 = 0.17,
      lift: p_348 = 0.1,
      reach: p_349 = 0.42,
      delay: p_350 = 0.045,
      wait: p_351 = 0,
    }: ThrowOptions = {},
  ) {
    const v_892 = [p_342.nx, p_342.ny, p_342.nz]
    let v_893 = [p_343.x - p_342.x, p_343.y - p_342.y, p_343.z - p_342.z]
    const v_894 = Math.hypot(...v_893)
    v_893 = v_893.map((p_352: number) => p_352 / v_894)
    const v_895 = [p_342.x, p_342.y, p_342.z]
    const v_896 = (p_353: number, p_354: number, p_355: number) =>
      [0, 1, 2].map(
        (p_356: number) =>
          v_895[p_356] + (v_893[p_356] * (1 - p_353) + v_892[p_356] * p_353) * p_354 + (p_356 === 1 ? p_355 : 0),
      )
    const v_897 = (p_357: number[]) => {
      const v_902 = Math.hypot(p_357[0] - v_895[0], p_357[1] - v_895[1], p_357[2] - v_895[2])
      const v_903 = this.surface.raycast(
        v_895[0] + v_892[0] * 0.004,
        v_895[1] + v_892[1] * 0.004,
        v_895[2] + v_892[2] * 0.004,
        (p_357[0] - v_895[0]) / v_902,
        (p_357[1] - v_895[1]) / v_902,
        (p_357[2] - v_895[2]) / v_902,
        v_902,
      )
      if (v_903 && v_903.t !== undefined) {
        return v_903.t
      }
      return -1
    }
    let v_898 = v_896(0.3, p_349, p_348)
    if (v_897(v_898) >= 0) {
      v_898 = v_896(0, p_349, p_348)
      const v_904 = v_897(v_898)
      if (v_904 >= 0) {
        v_898 = v_896(0, Math.max(0.04, v_904 - 0.03), p_348 * 0.3)
      }
    }
    let v_899 = Math.abs(v_892[1]) < 0.9 ? [v_892[2], 0, -v_892[0]] : [1, 0, 0]
    const v_900 = Math.hypot(...v_899)
    v_899 = v_899.map((p_358: number) => p_358 / v_900)
    const v_901 = [
      v_892[1] * v_899[2] - v_892[2] * v_899[1],
      v_892[2] * v_899[0] - v_892[0] * v_899[2],
      v_892[0] * v_899[1] - v_892[1] * v_899[0],
    ]

    for (let v_905 = 0; v_905 < p_344 && !(this.drops.length >= this.maxDrops); v_905++) {
      const v_906 = createPingPongFBO() * p_345
      const v_907 = createPingPongFBO() * p_345 * 1.15
      const v_908 = p_342.x + v_899[0] * v_906 + v_901[0] * v_907
      const v_909 = p_342.y + v_899[1] * v_906 + v_901[1] * v_907
      const v_910 = p_342.z + v_899[2] * v_906 + v_901[2] * v_907
      const v_911 = this.surface.closest(v_908, v_909, v_910, p_345 * 2.5 + 0.02)
      if (!v_911) {
        continue
      }
      const v_912 = (0.0007 + Math.random() ** 1.9 * 0.0038) * p_346
      const v_913 = p_347 * (0.82 + Math.random() * 0.4)
      const v_914 = v_898[0] + createPingPongFBO() * 0.01
      const v_915 = v_898[1] + createPingPongFBO() * 0.01
      const v_916 = v_898[2] + createPingPongFBO() * 0.01
      this.drops.push({
        kind: 0,
        t: -p_351 - Math.random() * p_350,
        T: v_913,
        r: v_912,
        sx: v_914,
        sy: v_915,
        sz: v_916,
        x: v_914,
        y: v_915,
        z: v_916,
        vx: (v_911.x - v_914) / v_913,
        vy: (v_911.y - v_915) / v_913 + GRAVITY_CONSTANT * 0.5 * v_913,
        vz: (v_911.z - v_916) / v_913,
        tx: v_911.x,
        ty: v_911.y,
        tz: v_911.z,
        nx: v_911.nx,
        ny: v_911.ny,
        nz: v_911.nz,
        leg: v_911.leg,
      })
    }
  }
  setRain(p_359: boolean) {
    this.rain = p_359
  }
  setLegCount(p_360: number) {
    const v_917 = p_360 > 1 ? 1 : 0
    this.maxDrops = this.caps.drops[v_917]
    this.maxBeads = this.caps.beads[v_917]
  }
  setRainStyle(p_361: string) {
    this.rainStyle = p_361
  }
  setLook(p_362: {
    envLo: [number, number, number] | number[]
    envHi: [number, number, number] | number[]
    rain: [number, number, number, number] | number[]
  }) {
    const v_918 = this.material.uniforms
    v_918.Yw.value.set(p_362.envLo[0], p_362.envLo[1], p_362.envLo[2])
    v_918.Yv.value.set(p_362.envHi[0], p_362.envHi[1], p_362.envHi[2])
    v_918.Y1e.value.set(p_362.rain[0], p_362.rain[1], p_362.rain[2], p_362.rain[3])
  }
  setLegWater(p_363: number, p_364: { bead: number; slip: number }) {
    this.legWater[p_363].bead = p_364.bead
    this.legWater[p_363].slip = p_364.slip
  }
  setFootprint(p_365: number, p_366: number, p_367: number, p_368: number) {
    const v_919 = this.rainOver
    v_919.x = p_365
    v_919.z = p_366
    v_919.w = p_367
    v_919.d = p_368
    v_919.rate = Math.sqrt((p_367 * p_368) / 0.09)
  }
  shakeOff() {
    for (const v_920 of this.beads) {
      if (v_920.r > 0.0008) {
        this._drip(v_920)
      }
    }
    this.beads.length = 0
  }
  dryAll() {
    this.drops.length = 0
    this.beads.length = 0
    this.puddle.fill(0)
    this.wetmap.clear()
  }
  _impact(
    p_369: number,
    p_370: number,
    p_371: number,
    p_372: number,
    p_373: number,
    p_374: number,
    p_375: number,
    p_376: number,
    p_377: number,
    p_378: number,
    p_379: boolean,
    p_380 = 0,
  ) {
    const v_921 = Math.hypot(p_375, p_376, p_377)
    const v_922 = p_375 * p_372 + p_376 * p_373 + p_377 * p_374
    const v_923 = this.events
    const v_924 = v_921 * v_921 * p_378 * p_378 * p_378 * 1000000
    v_923.impacts++
    v_923.energy += v_924
    v_923.ex += p_369 * v_924
    v_923.ey += p_370 * v_924
    v_923.ez += p_371 * v_924
    const v_925 = p_378 * (2.5 + v_921 * 0.55) + 0.0015
    this.wetmap.stamp(p_369, p_370, p_371, v_925, 0.5 + p_378 * 130, 0.95, p_379 ? 1 : 0.5, 1)
    if (p_378 > 0.0006 && Math.random() < Math.min(1, this.legWater[p_380].bead * 2) * 0.85) {
      this._addBead(p_369, p_370, p_371, p_372, p_373, p_374, p_378 * 0.92, p_380)
    }
    if (p_379 && this.beads.length < this.maxBeads - 40) {
      let v_926 = p_374
      const v_927 = 0
      let v_928 = -p_372
      const v_929 = Math.hypot(v_926, v_928) || 1
      v_926 /= v_929
      v_928 /= v_929
      const v_930 = p_373 * v_928 - p_374 * v_927
      const v_931 = p_374 * v_926 - p_372 * v_928
      const v_932 = p_372 * v_927 - p_373 * v_926
      for (let v_933 = 0, v_934 = this.mobile ? 2 : 3; v_933 < v_934; v_933++) {
        const v_935 = createPingPongFBO() * v_925 * 0.55
        const v_936 = createPingPongFBO() * v_925 * 0.55
        const v_937 = this.surface.closest(
          p_369 + v_926 * v_935 + v_930 * v_936,
          p_370 + v_927 * v_935 + v_931 * v_936,
          p_371 + v_928 * v_935 + v_932 * v_936,
          v_925 + 0.012,
        )
        if (v_937) {
          this._addBead(
            v_937.x,
            v_937.y,
            v_937.z,
            v_937.nx,
            v_937.ny,
            v_937.nz,
            0.0005 + Math.random() * 0.0008,
            v_937.leg ?? 0,
          )
        }
      }
    }
    if (v_921 > 1 && this.drops.length < this.maxDrops - 8) {
      const v_938 = Math.min(p_379 ? 6 : 2, Math.round(v_921 * p_378 * 1200))
      const v_939 = p_375 - v_922 * p_372
      const v_940 = p_376 - v_922 * p_373
      const v_941 = p_377 - v_922 * p_374
      for (let v_942 = 0; v_942 < v_938; v_942++) {
        let v_943 = createPingPongFBO()
        let v_944 = createPingPongFBO()
        let v_945 = createPingPongFBO()
        const v_946 = v_943 * p_372 + v_944 * p_373 + v_945 * p_374
        v_943 -= v_946 * p_372
        v_944 -= v_946 * p_373
        v_945 -= v_946 * p_374
        const v_947 = Math.hypot(v_943, v_944, v_945) || 1
        const v_948 = v_921 * (0.18 + Math.random() * 0.42)
        const v_949 = v_921 * (0.12 + Math.random() * 0.3)
        const v_950 = p_378 * (0.22 + Math.random() * 0.35)
        if (!(v_950 < 0.00025)) {
          this.drops.push({
            kind: 1,
            t: 0,
            r: v_950,
            x: p_369 + p_372 * 0.002,
            y: p_370 + p_373 * 0.002,
            z: p_371 + p_374 * 0.002,
            vx: v_939 * 0.3 + (v_943 / v_947) * v_948 + p_372 * v_949,
            vy: v_940 * 0.3 + (v_944 / v_947) * v_948 + p_373 * v_949,
            vz: v_941 * 0.3 + (v_945 / v_947) * v_948 + p_374 * v_949,
          })
        }
      }
    }
  }
  _addBead(
    p_381: number,
    p_382: number,
    p_383: number,
    p_384: number,
    p_385: number,
    p_386: number,
    p_387: number,
    p_388 = 0,
  ) {
    if (this.beads.length >= this.maxBeads) {
      let v_951: BeadItem | null = null
      let v_952 = 0.02
      for (const v_953 of this.beads) {
        const v_954 = Math.hypot(v_953.x - p_381, v_953.y - p_382, v_953.z - p_383)
        if (v_954 < v_952) {
          v_952 = v_954
          v_951 = v_953
        }
      }
      if (v_951) {
        v_951.r = Math.cbrt(v_951.r ** 3 + p_387 ** 3 * 0.8)
      }
      return
    }
    this.beads.push({
      x: p_381,
      y: p_382,
      z: p_383,
      nx: p_384,
      ny: p_385,
      nz: p_386,
      leg: p_388,
      vx: 0,
      vy: 0,
      vz: 0,
      r: p_387,
      age: 0,
      lx: p_381,
      ly: p_382,
      lz: p_383,
      wob: Math.random() * 6.28,
      soakT: Math.random(),
    })
  }
  _floorHit(p_389: number, p_390: number, p_391: number, p_392: number) {
    this.events.floor++
    this.events.fx = p_389
    this.events.fz = p_390
    const [v_955, v_956] = this.puddleCenter
    const v_957 = ((p_389 - v_955) / SPLASH_INITIAL_VELOCITY + 0.5) * MAX_SPLASH_PARTICLES
    const v_958 = ((p_390 - v_956) / SPLASH_INITIAL_VELOCITY + 0.5) * MAX_SPLASH_PARTICLES
    const v_959 = Math.min(0.6, (p_391 / 0.002) ** 3 * 0.16)
    const v_960 = 1.4 + p_391 * 700
    for (let v_961 = Math.floor(v_958 - v_960 * 2); v_961 <= v_958 + v_960 * 2; v_961++) {
      for (let v_962 = Math.floor(v_957 - v_960 * 2); v_962 <= v_957 + v_960 * 2; v_962++) {
        if (v_962 < 0 || v_961 < 0 || v_962 >= MAX_SPLASH_PARTICLES || v_961 >= MAX_SPLASH_PARTICLES) {
          continue
        }
        const v_963 = ((v_962 - v_957) ** 2 + (v_961 - v_958) ** 2) / (v_960 * v_960)
        this.puddle[v_961 * MAX_SPLASH_PARTICLES + v_962] += v_959 * Math.exp(-v_963)
      }
    }
    if (p_391 > 0.0007 || Math.random() < 0.25) {
      this.ripples[this.rippleIdx++ % this.ripples.length].set(
        p_389,
        p_390,
        this.time,
        Math.min(1, 0.35 + p_391 * 300 + p_392 * 0.1),
      )
    }
    if (p_392 > 1.5 && p_391 > 0.0008 && this.drops.length < this.maxDrops - 3) {
      for (let v_964 = 0; v_964 < 2; v_964++) {
        const v_965 = Math.random() * 6.283
        const v_966 = 0.25 + Math.random() * 0.5
        this.drops.push({
          kind: 1,
          t: 0,
          r: p_391 * 0.3,
          x: p_389,
          y: 0.002,
          z: p_390,
          vx: Math.cos(v_965) * v_966,
          vy: 0.6 + Math.random() * 0.6,
          vz: Math.sin(v_965) * v_966,
        })
      }
    }
  }
  update(p_393: number) {
    this.time += p_393
    const v_967 = this.surface
    const v_968 = this.wetmap
    if (this.rain) {
      this._spawnRain(p_393)
    }
    const v_969 = this.drops
    for (let v_970 = v_969.length - 1; v_970 >= 0; v_970--) {
      const v_971 = v_969[v_970]
      let v_972 = false
      v_971.t += p_393
      if (v_971.kind === 0) {
        if (v_971.t < 0) {
          continue
        }
        if (v_971.T !== undefined && v_971.t >= v_971.T) {
          const v_973 = v_971.vx
          const v_974 = v_971.vy - GRAVITY_CONSTANT * v_971.T
          const v_975 = v_971.vz
          this._impact(
            v_971.tx ?? 0,
            v_971.ty ?? 0,
            v_971.tz ?? 0,
            v_971.nx ?? 0,
            v_971.ny ?? 0,
            v_971.nz ?? 0,
            v_973,
            v_974,
            v_975,
            v_971.r,
            true,
            v_971.leg || 0,
          )
          v_972 = true
        } else {
          v_971.x = (v_971.sx ?? 0) + v_971.vx * v_971.t
          v_971.y = (v_971.sy ?? 0) + v_971.vy * v_971.t - GRAVITY_CONSTANT * 0.5 * v_971.t * v_971.t
          v_971.z = (v_971.sz ?? 0) + v_971.vz * v_971.t
        }
      } else {
        const v_976 = Math.hypot(v_971.vx, v_971.vy, v_971.vz) * p_393 > 0.006 ? 3 : 1
        const v_977 = p_393 / v_976
        for (let v_978 = 0; v_978 < v_976 && !v_972; v_978++) {
          v_971.vy -= GRAVITY_CONSTANT * v_977
          const v_979 = 1 - v_977 * 0.8
          v_971.vx *= v_979
          v_971.vy *= v_979
          v_971.vz *= v_979
          v_971.x += v_971.vx * v_977
          v_971.y += v_971.vy * v_977
          v_971.z += v_971.vz * v_977
          if (v_971.y < v_971.r) {
            this._floorHit(v_971.x, v_971.z, v_971.r, Math.hypot(v_971.vx, v_971.vy, v_971.vz))
            v_972 = true
            break
          }
          const v_980 = Math.hypot(v_971.vx, v_971.vy, v_971.vz)
          if (v_971.t > 0.025 && v_967.inBounds(v_971.x, v_971.y, v_971.z, 0.01)) {
            const v_981 = v_967.closest(v_971.x, v_971.y, v_971.z, v_971.r + v_980 * v_977 + 0.004)
            if (v_981 && ((v_981.dist ?? 0) < v_971.r || (v_981.side ?? 0) < 0)) {
              if (v_980 > 1.4) {
                this._impact(
                  v_981.x,
                  v_981.y,
                  v_981.z,
                  v_981.nx,
                  v_981.ny,
                  v_981.nz,
                  v_971.vx,
                  v_971.vy,
                  v_971.vz,
                  v_971.r,
                  false,
                  v_981.leg ?? 0,
                )
              } else {
                v_968.stamp(v_981.x, v_981.y, v_981.z, v_971.r * 2.2 + 0.001, 0.35, 0.6, 0.2, 0.8)
                this._addBead(v_981.x, v_981.y, v_981.z, v_981.nx, v_981.ny, v_981.nz, v_971.r, v_981.leg ?? 0)
              }
              v_972 = true
            }
          }
        }
        if (v_971.t > 4) {
          v_972 = true
        }
      }
      if (v_972) {
        v_969[v_970] = v_969[v_969.length - 1]
        v_969.pop()
      }
    }
    this._updateBeads(p_393)
    this._updatePuddle(p_393)
  }
  _updateBeads(p_394: number) {
    const v_982 = this.surface
    const v_983 = this.wetmap
    const v_984 = this.beads
    this.sliding = false
    for (let v_985 = v_984.length - 1; v_985 >= 0; v_985--) {
      const v_986 = v_984[v_985]
      v_986.age += p_394
      let v_987 = false
      const v_988 = -GRAVITY_CONSTANT * v_986.ny
      let v_989 = -v_988 * v_986.nx
      let v_990 = -GRAVITY_CONSTANT - v_988 * v_986.ny
      let v_991 = -v_988 * v_986.nz
      const v_992 = Math.hypot(v_989, v_990, v_991)
      const v_993 = v_992 / GRAVITY_CONSTANT
      const v_994 = this.legWater[v_986.leg || 0]
      const v_995 = WATER_VISCOSITY / v_994.slip
      const v_996 = v_993 > 0.03 ? Math.min(2.5, Math.max(0, (v_986.r * Math.sqrt(v_993) - v_995) / v_995)) : 0
      if (v_996 > 0) {
        v_989 /= v_992
        v_990 /= v_992
        v_991 /= v_992
        v_986.wob += p_394 * (1.6 + Math.random() * 2.4)
        const v_1000 =
          Math.sin(v_986.wob) * 0.55 + Math.sin(v_986.wob * 2.7 + v_986.r * 4000) * 0.25 + (Math.random() - 0.5) * 0.6
        const v_1001 = v_986.ny * v_991 - v_986.nz * v_990
        const v_1002 = v_986.nz * v_989 - v_986.nx * v_991
        const v_1003 = v_986.nx * v_990 - v_986.ny * v_989
        const v_1004 = GRAVITY_CONSTANT * 0.32 * v_996
        v_986.vx += (v_989 + v_1001 * v_1000) * v_1004 * p_394
        v_986.vy += (v_990 + v_1002 * v_1000) * v_1004 * p_394
        v_986.vz += (v_991 + v_1003 * v_1000) * v_1004 * p_394
      }
      const v_997 = Math.exp(-p_394 * (v_996 > 0 ? 6.5 : 30))
      v_986.vx *= v_997
      v_986.vy *= v_997
      v_986.vz *= v_997
      const v_998 = v_986.vx * v_986.nx + v_986.vy * v_986.ny + v_986.vz * v_986.nz
      v_986.vx -= v_998 * v_986.nx
      v_986.vy -= v_998 * v_986.ny
      v_986.vz -= v_998 * v_986.nz
      let v_999 = Math.hypot(v_986.vx, v_986.vy, v_986.vz)
      if (v_999 > 0.55) {
        const v_1005 = 0.55 / v_999
        v_986.vx *= v_1005
        v_986.vy *= v_1005
        v_986.vz *= v_1005
        v_999 = 0.55
      }
      if (v_999 > 0.0001) {
        if (v_999 > 0.004) {
          this.sliding = true
        }
        const v_1006 = v_982.closest(
          v_986.x + v_986.vx * p_394,
          v_986.y + v_986.vy * p_394,
          v_986.z + v_986.vz * p_394,
          0.02,
        )
        if (!v_1006) {
          this._drip(v_986)
          v_987 = true
        } else {
          v_986.x = v_1006.x
          v_986.y = v_1006.y
          v_986.z = v_1006.z
          v_986.nx = v_1006.nx
          v_986.ny = v_1006.ny
          v_986.nz = v_1006.nz
          v_986.leg = v_1006.leg ?? 0
          const v_1007 = Math.hypot(v_986.x - v_986.lx, v_986.y - v_986.ly, v_986.z - v_986.lz)
          if (v_1007 > 0.0016) {
            v_983.stamp(v_986.lx, v_986.ly, v_986.lz, v_986.r * 0.62, 0.2, 0.5, 0.08, 0.18, v_986.x, v_986.y, v_986.z)
            v_986.r -= v_1007 * 0.0085
            v_986.lx = v_986.x
            v_986.ly = v_986.y
            v_986.lz = v_986.z
          }
          if (v_986.ny < -0.45 && v_986.r > 0.0016 && v_999 > 0.02) {
            this._drip(v_986)
            v_987 = true
          }
        }
      }
      v_986.r -= (p_394 * 0.000035) / (v_994.bead * v_994.bead)
      v_986.soakT += p_394
      if (v_986.soakT > 0.6) {
        v_986.soakT = 0
        v_983.stamp(v_986.x, v_986.y, v_986.z, v_986.r * 1.25, 0.06, 0.05, 0, 0.4)
      }
      if (v_986.y < v_986.r * 0.6 + 0.0015) {
        this._floorHit(v_986.x, v_986.z, v_986.r, 0.2)
        v_987 = true
      }
      if (v_986.r < 0.00045) {
        v_987 = true
      }
      if (v_987) {
        v_984[v_985] = v_984[v_984.length - 1]
        v_984.pop()
      }
    }
    for (let v_1008 = 0; v_1008 < v_984.length; v_1008++) {
      const v_1009 = v_984[v_1008]
      for (let v_1010 = v_1008 + 1; v_1010 < v_984.length; v_1010++) {
        const v_1011 = v_984[v_1010]
        const v_1012 = v_1009.x - v_1011.x
        const v_1013 = v_1009.y - v_1011.y
        const v_1014 = v_1009.z - v_1011.z
        const v_1015 = (v_1009.r + v_1011.r) * 0.85
        if (v_1012 * v_1012 + v_1013 * v_1013 + v_1014 * v_1014 > v_1015 * v_1015) {
          continue
        }
        const v_1016 = v_1009.r ** 3
        const v_1017 = v_1011.r ** 3
        const v_1018 = v_1016 + v_1017
        const v_1019 = v_1016 >= v_1017 ? v_1009 : v_1011
        v_1009.x = (v_1009.x * v_1016 + v_1011.x * v_1017) / v_1018
        v_1009.y = (v_1009.y * v_1016 + v_1011.y * v_1017) / v_1018
        v_1009.z = (v_1009.z * v_1016 + v_1011.z * v_1017) / v_1018
        v_1009.vx = (v_1009.vx * v_1016 + v_1011.vx * v_1017) / v_1018
        v_1009.vy = (v_1009.vy * v_1016 + v_1011.vy * v_1017) / v_1018
        v_1009.vz = (v_1009.vz * v_1016 + v_1011.vz * v_1017) / v_1018
        v_1009.nx = v_1019.nx
        v_1009.ny = v_1019.ny
        v_1009.nz = v_1019.nz
        v_1009.r = Math.cbrt(v_1018)
        v_1009.age = Math.min(v_1009.age, v_1011.age) + 0.05
        v_984[v_1010] = v_984[v_984.length - 1]
        v_984.pop()
        v_1010--
      }
    }
  }
  _drip(p_395: BeadItem) {
    if (!(this.drops.length >= this.maxDrops)) {
      this.drops.push({
        kind: 2,
        t: 0,
        r: p_395.r * 0.95,
        x: p_395.x + p_395.nx * p_395.r,
        y: p_395.y + p_395.ny * p_395.r,
        z: p_395.z + p_395.nz * p_395.r,
        vx: p_395.vx ?? 0,
        vy: (p_395.vy ?? 0) - 0.05,
        vz: p_395.vz ?? 0,
      })
    }
  }
  _spawnRain(p_396: number) {
    const v_1020 = this.rainOver
    const v_1021 = this.rainStyle === 'shower'
    for (
      this.rainAcc += p_396 * (this.mobile ? 110 : 170) * (v_1021 ? 1.5 : v_1020.rate);
      this.rainAcc > 1 && this.drops.length < this.maxDrops;
    ) {
      this.rainAcc -= 1
      if (v_1021) {
        const v_1025 = Math.random() * 6.2832
        const v_1026 = Math.sqrt(Math.random())
        const v_1027 = 0.11 + v_1020.w * 0.5
        const v_1028 = 0.11 + v_1020.d * 0.5
        this.drops.push({
          kind: 3,
          t: 0,
          r: 0.0007 + Math.random() * 0.001,
          x: v_1020.x + Math.cos(v_1025) * v_1026 * v_1027,
          y: 1.02 + Math.random() * 0.35,
          z: v_1020.z + Math.sin(v_1025) * v_1026 * v_1028,
          vx: Math.cos(v_1025) * v_1026 * 0.22,
          vy: -4.3,
          vz: Math.sin(v_1025) * v_1026 * 0.22,
        })
        continue
      }
      const v_1022 = Math.random() < 0.45
      const v_1023 = v_1020.x + (Math.random() - 0.5) * (v_1020.w + (v_1022 ? 0.65 : 0))
      const v_1024 = v_1020.z + (Math.random() - 0.5) * (v_1020.d + (v_1022 ? 0.6 : 0))
      this.drops.push({
        kind: 3,
        t: 0,
        r: 0.0006 + Math.random() * 0.0009,
        x: v_1023,
        y: 1 + Math.random() * 0.35,
        z: v_1024,
        vx: 0.1,
        vy: -3.8,
        vz: 0.05,
      })
    }
  }
  _updatePuddle(p_397: number) {
    this.puddleTimer += p_397
    if (this.puddleTimer < 1 / 20) {
      return
    }
    const v_1029 = this.puddleTimer
    this.puddleTimer = 0
    const v_1030 = this.puddle
    const v_1031 = this.puddleBytes
    const v_1032 = MAX_SPLASH_PARTICLES
    const v_1033 = Math.min(0.2, v_1029 * 1.5)
    let v_1034 = false
    for (let v_1035 = 1; v_1035 < v_1032 - 1; v_1035++) {
      for (let v_1036 = 1; v_1036 < v_1032 - 1; v_1036++) {
        const v_1037 = v_1035 * v_1032 + v_1036
        const v_1038 = v_1030[v_1037]
        const v_1039 =
          v_1030[v_1037 - 1] + v_1030[v_1037 + 1] + v_1030[v_1037 - v_1032] + v_1030[v_1037 + v_1032] - v_1038 * 4
        v_1030[v_1037] = Math.max(0, v_1038 + v_1039 * v_1033 * 0.25 - v_1029 * 0.012)
      }
    }
    for (let v_1040 = 0; v_1040 < v_1030.length; v_1040++) {
      const v_1041 = Math.min(255, v_1030[v_1040] * 255)
      v_1031[v_1040] = v_1041
      if (v_1041 > 0) {
        v_1034 = true
      }
    }
    if (v_1034 || this._pudWasWet) {
      this.puddleTex.needsUpdate = true
    }
    this._pudWasWet = v_1034
  }
  sync(p_398: THREE.Camera, p_399: THREE.Texture, p_400: THREE.Vector2, p_401: THREE.Vector3) {
    const v_1042 = this.material.uniforms
    v_1042.Y1o.value = p_399
    v_1042.Y1L.value.copy(p_400)
    v_1042.YN.value.copy(p_401).transformDirection(p_398.matrixWorldInverse)
    const v_1043 = new THREE.Matrix4()
    const v_1044 = new THREE.Vector3()
    const v_1045 = new THREE.Vector3()
    const v_1046 = new THREE.Vector3()
    this.keyWorld.copy(p_401)
    this.glintMat.uniforms.Y1J.value = this.time
    let v_1047 = 0
    const v_1048 = this.beadMesh
    const v_1049 = v_1048.geometry.attributes.aR.array
    const v_1050 = v_1048.instanceMatrix.array
    const v_1051 = this.decalMesh.instanceMatrix.array
    for (const v_1065 of this.beads) {
      v_1045.set(v_1065.nx, v_1065.ny, v_1065.nz)
      const v_1066 = Math.hypot(v_1065.vx, v_1065.vy, v_1065.vz)
      if (v_1066 > 0.01) {
        v_1044.set(v_1065.vx / v_1066, v_1065.vy / v_1066, v_1065.vz / v_1066)
      } else {
        v_1044.set(v_1065.nx * v_1065.ny, -1 + v_1065.ny * v_1065.ny, v_1065.nz * v_1065.ny)
        if (v_1044.lengthSq() < 0.000001) {
          v_1044.set(1, 0, 0).cross(v_1045)
        }
        v_1044.normalize()
      }
      v_1046.crossVectors(v_1044, v_1045).normalize()
      v_1044.crossVectors(v_1045, v_1046).normalize()
      const v_1067 = Math.min(1, 0.55 + v_1065.age * 9)
      const v_1068 =
        Math.min(0.85, v_1066 / 0.14) + (v_1066 <= 0.01 ? Math.sqrt(Math.max(0, 1 - v_1065.ny * v_1065.ny)) * 0.12 : 0)
      const v_1069 = v_1065.r * v_1067
      const v_1070 = v_1069 * (1 + v_1068)
      const v_1071 = v_1069 * 0.64
      const v_1072 = v_1069 * (1 - v_1068 * 0.12)
      const v_1073 = v_1065.x - v_1065.nx * v_1069 * 0.16 + v_1044.x * v_1069 * v_1068 * 0.2
      const v_1074 = v_1065.y - v_1065.ny * v_1069 * 0.16 + v_1044.y * v_1069 * v_1068 * 0.2
      const v_1075 = v_1065.z - v_1065.nz * v_1069 * 0.16 + v_1044.z * v_1069 * v_1068 * 0.2
      v_1043.set(
        v_1044.x * v_1070,
        v_1045.x * v_1071,
        v_1046.x * v_1072,
        v_1073,
        v_1044.y * v_1070,
        v_1045.y * v_1071,
        v_1046.y * v_1072,
        v_1074,
        v_1044.z * v_1070,
        v_1045.z * v_1071,
        v_1046.z * v_1072,
        v_1075,
        0,
        0,
        0,
        1,
      )
      v_1043.toArray(v_1050, v_1047 * 16)
      v_1049[v_1047] = v_1069
      const v_1076 = v_1069 * 1.35
      const v_1077 = v_1076 * (1 + v_1068)
      v_1043.set(
        v_1044.x * v_1077,
        v_1046.x * v_1076,
        v_1045.x,
        v_1065.x + v_1065.nx * 0.0003,
        v_1044.y * v_1077,
        v_1046.y * v_1076,
        v_1045.y,
        v_1065.y + v_1065.ny * 0.0003,
        v_1044.z * v_1077,
        v_1046.z * v_1076,
        v_1045.z,
        v_1065.z + v_1065.nz * 0.0003,
        0,
        0,
        0,
        1,
      )
      v_1043.toArray(v_1051, v_1047 * 16)
      v_1047++
    }
    v_1048.count = v_1047
    v_1048.instanceMatrix.needsUpdate = true
    v_1048.geometry.attributes.aR.needsUpdate = true
    this.decalMesh.count = v_1047
    this.decalMesh.instanceMatrix.needsUpdate = true
    const v_1052 = p_398.position
    const v_1053 = p_401
    const v_1054 = this.beads.filter(
      (p_402: BeadItem) =>
        p_402.r > 0.0012 && p_402.age > 0.15 && p_402.nx * v_1053.x + p_402.ny * v_1053.y + p_402.nz * v_1053.z > -0.15,
    )
    v_1054.sort((p_403: BeadItem, p_404: BeadItem) => p_404.r - p_403.r)
    const v_1055 = [0, 0]
    const v_1056 = [0, 0]
    for (const v_1078 of v_1054) {
      const v_1079 = v_1078.age < 1.2 ? 1 : Math.max(0, 1 - (v_1078.age - 1.2) / 3)
      const v_1080 = v_1078.leg || 0
      const v_1081 = v_1055[v_1080] < this.keepGlints && v_1078.r > 0.0015 ? 0.3 : 0
      if (v_1081 > v_1079) {
        v_1055[v_1080]++
      }
      v_1078.glow = Math.max(v_1079, v_1081)
    }
    const v_1057 = v_1054
      .filter((p_405: BeadItem) => (p_405.glow ?? 0) > 0.02)
      .sort((p_406: BeadItem, p_407: BeadItem) => (p_407.glow ?? 0) * p_407.r - (p_406.glow ?? 0) * p_406.r)
    const v_1058 = this.glintPos.array
    const v_1059 = this.glintPhase.array
    let v_1060 = 0
    for (const v_1082 of v_1057) {
      const v_1083 = v_1082.leg || 0
      if (v_1056[v_1083] >= this.maxGlints) {
        continue
      }
      v_1056[v_1083]++
      const v_1084 = v_1082.r * 0.32
      const v_1085 = v_1082.x + v_1082.nx * v_1084
      const v_1086 = v_1082.y + v_1082.ny * v_1084
      const v_1087 = v_1082.z + v_1082.nz * v_1084
      const v_1088 = v_1052.x - v_1085
      const v_1089 = v_1052.y - v_1086
      const v_1090 = v_1052.z - v_1087
      const v_1091 = Math.hypot(v_1088, v_1089, v_1090) || 1
      const v_1092 = v_1053.x + v_1088 / v_1091
      const v_1093 = v_1053.y + v_1089 / v_1091
      const v_1094 = v_1053.z + v_1090 / v_1091
      const v_1095 = Math.hypot(v_1092, v_1093, v_1094) || 1
      v_1058[v_1060 * 4] = v_1085 + (v_1092 / v_1095) * v_1082.r * 0.55
      v_1058[v_1060 * 4 + 1] = v_1086 + (v_1093 / v_1095) * v_1082.r * 0.55
      v_1058[v_1060 * 4 + 2] = v_1087 + (v_1094 / v_1095) * v_1082.r * 0.55
      v_1058[v_1060 * 4 + 3] = v_1082.r
      v_1059[v_1060 * 2] = ((v_1082.wob ?? 0) % 6.2831) / 6.2831
      v_1059[v_1060 * 2 + 1] = v_1082.glow ?? 0
      v_1060++
    }
    this.glintGeo.instanceCount = v_1060
    this.glintPos.needsUpdate = true
    this.glintPhase.needsUpdate = true
    v_1047 = 0
    const v_1061 = this.dropMesh
    const v_1062 = v_1061.geometry.attributes.aR.array
    const v_1063 = v_1061.instanceMatrix.array
    const v_1064 = v_1061.geometry.attributes.aKind.array
    for (const v_1096 of this.drops) {
      if (v_1096.t < 0) {
        continue
      }
      const v_1097 = v_1096.vx
      let v_1098 = v_1096.vy
      const v_1099 = v_1096.vz
      if (v_1096.kind === 0) {
        v_1098 = v_1096.vy - GRAVITY_CONSTANT * v_1096.t
      }
      const v_1100 = Math.hypot(v_1097, v_1098, v_1099) || 1
      v_1044.set(v_1097 / v_1100, v_1098 / v_1100, v_1099 / v_1100)
      v_1045.set(0, 1, 0)
      if (Math.abs(v_1044.y) > 0.95) {
        v_1045.set(1, 0, 0)
      }
      v_1046.crossVectors(v_1044, v_1045).normalize()
      v_1045.crossVectors(v_1046, v_1044).normalize()
      const v_1101 = Math.min(v_1096.kind === 3 ? 16 : 4.5, (v_1100 * (v_1096.kind === 3 ? 0.014 : 0.009)) / v_1096.r)
      const v_1102 = v_1096.r * (1 + v_1101)
      const v_1103 = v_1096.r * (v_1096.kind === 3 ? 1.25 : 1)
      const v_1104 = v_1102 - v_1103
      v_1043.set(
        v_1044.x * v_1102,
        v_1045.x * v_1103,
        v_1046.x * v_1103,
        v_1096.x - v_1044.x * v_1104,
        v_1044.y * v_1102,
        v_1045.y * v_1103,
        v_1046.y * v_1103,
        v_1096.y - v_1044.y * v_1104,
        v_1044.z * v_1102,
        v_1045.z * v_1103,
        v_1046.z * v_1103,
        v_1096.z - v_1044.z * v_1104,
        0,
        0,
        0,
        1,
      )
      v_1043.toArray(v_1063, v_1047 * 16)
      v_1062[v_1047] = v_1103
      v_1064[v_1047] = v_1096.kind
      v_1047++
    }
    v_1061.count = v_1047
    v_1061.instanceMatrix.needsUpdate = true
    v_1061.geometry.attributes.aR.needsUpdate = true
    v_1061.geometry.attributes.aKind.needsUpdate = true
  }
}

export {
  createPingPongFBO,
  GLSL_FLOOR_RIPPLES_FRAG,
  GLSL_FLOOR_RIPPLES_VERT,
  GLSL_RAIN_PARTICLES_FRAG,
  GLSL_RAIN_PARTICLES_VERT,
  GLSL_WATER_DROPLETS_FRAG,
  GLSL_WATER_DROPLETS_VERT,
  GRAVITY_CONSTANT,
  MAX_SPLASH_PARTICLES,
  SPLASH_INITIAL_VELOCITY,
  WATER_VISCOSITY,
  WaterSimulationSystem,
}
