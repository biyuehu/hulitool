// 雨丝 Wet Denier Lab — 湿润图 Ping-Pong FBO 双缓冲模拟 (Wetmap Buffer Manager)
import * as THREE from 'three'
import type { WaterInteractionConfig } from './constants'
import { GLSL_COMMON_SKINNING } from './shaders'

const WETMAP_MAX_INTENSITY = 0.44
const GLSL_WETMAP_DILATE_VERT = `\n${GLSL_COMMON_SKINNING}\nuniform vec2 Y1;varying vec3 Z5B,Z5y;void main(){mat3 Z8;vec3 Z3r=Z3X(position,Z8);Z5B=(modelMatrix*vec4(Z3r,1.0)).xyz;Z5y=mat3(modelMatrix)*Z3Y(Z8,normal);gl_Position=vec4((uv.x*Y1.x+Y1.y)*2.0-1.0,uv.y*2.0-1.0,0.0,1.0);}`
const GLSL_WETMAP_DILATE_FRAG = `\nuniform float Y12,Y1H;varying vec3 Z5B,Z5y;void main(){if(Y12<0.5){gl_FragColor=vec4(Z5B-vec3(0.0, ${WETMAP_MAX_INTENSITY.toFixed(2)},0.0),1.0);return;}vec3 Zg=dFdx(Z5B)*Y1H,Zh=dFdy(Z5B)*Y1H;vec3 Z3b=normalize(cross(Zg,Zh));vec3 Z28=vec3(Z3b.x*Z3b.y,Z3b.y*Z3b.y-1.0,Z3b.z*Z3b.y);float Z3=dot(Zg,Zg),Z4=dot(Zg,Zh),Z5=dot(Zh,Zh),Z1s=Z3*Z5-Z4*Z4;float Z3K=dot(Zg,Z28),Z3L=dot(Zh,Z28);vec2 Z1X=Z1s>1e-12?vec2(Z5*Z3K-Z4*Z3L,-Z4*Z3K+Z3*Z3L)/Z1s:vec2(0.0);float Z3l=normalize(Z5y).y;gl_FragColor=vec4(clamp(Z1X,-4.0,4.0),sqrt(max(0.0,1.0-Z3l*Z3l)),1.0);}`
const GLSL_WETMAP_BLIT_VERT = 'varying vec2 Z5J;void main(){Z5J=uv;gl_Position=vec4(position.xy,0.0,1.0);}'
const GLSL_WETMAP_PINGPONG_FRAG =
  '\nuniform sampler2D Y18,Y17,YE;uniform vec2 Y1G,YF;uniform float Yo,Yn,Y1B,Ym,Y1P;uniform vec4 YR[2];varying vec2 Z5J;void main(){vec4 Z12=texture2D(Y18,Z5J);float Z2E=texture2D(Y17,Z5J).a;vec2 Z3m[4];Z3m[0]=vec2(Y1G.x,0.0);Z3m[1]= -Z3m[0];Z3m[2]=vec2(0.0,Y1G.y);Z3m[3]= -Z3m[2];if(Z2E<0.5){vec4 Z4g=vec4(0.0);float Z3b=0.0;for(int Z2y=0;Z2y<4;Z2y++){float Z34=texture2D(Y17,Z5J+Z3m[Z2y]).a;Z4g+=texture2D(Y18,Z5J+Z3m[Z2y])*Z34;Z3b+=Z34;}gl_FragColor=Z3b>0.0?Z4g/Z3b:vec4(0.0);return;}float Z5T=Z12.r,Z1V=Z12.g,Z4G=Z12.b;vec4 Z1N=Z5J.x<0.5?YR[0]:YR[1];vec3 Z1M=texture2D(YE,Z5J).rgb;float Z37=smoothstep(0.35,1.1,Z1V)*Z1M.z;vec2 ZK=Z5J-Z1M.xy*YF*Ym*Z37*Yo;float Z5h=texture2D(Y18,ZK).g*texture2D(Y17,ZK).a;Z1V=mix(Z1V,max(Z5h,Z1V*0.6),Z37*0.9);float Z4D=min(Z1V,Y1B*Z1N.x*Yo);Z1V-=Z4D;Z5T+=Z4D*0.9;float Z2N=0.0;for(int Z2y=0;Z2y<4;Z2y++){float Z34=texture2D(Y17,Z5J+Z3m[Z2y]).a;Z2N+=(texture2D(Y18,Z5J+Z3m[Z2y]).r-Z12.r)*Z34;}Z5T+=Z2N*Y1P*Z1N.y*Yo;Z5T=max(0.0,Z5T-Yn*Yo);Z1V=max(0.0,Z1V-(Yn*1.5+Z1N.z)*Yo);Z4G=max(0.0,Z4G-Yo*2.2);gl_FragColor=vec4(min(Z5T,1.6),min(Z1V,1.6),Z4G,1.0);}'
const GLSL_SPLASH_PARTICLES_VERT =
  '\nattribute vec4 aRect,aA,aB,aAmt;varying vec2 Z5J;varying vec4 Z5j,Z5l,Z5k;void main(){vec2 uv=mix(aRect.xy,aRect.zw,position.xy*0.5+0.5);Z5J=uv;Z5j=aA;Z5l=aB;Z5k=aAmt;gl_Position=vec4(uv*2.0-1.0,0.0,1.0);}'
const GLSL_SPLASH_PARTICLES_FRAG = `\nuniform sampler2D Y17;varying vec2 Z5J;varying vec4 Z5j,Z5l,Z5k;float Z2l(vec3 Z3r){Z3r=fract(Z3r*0.3183099+0.1);Z3r*=17.0;return fract(Z3r.x*Z3r.y*Z3r.z*(Z3r.x+Z3r.y+Z3r.z));}float Z3i(vec3 Z66){vec3 Z2y=floor(Z66),Z1M=fract(Z66);Z1M=Z1M*Z1M*(3.0-2.0*Z1M);return mix(mix(mix(Z2l(Z2y),Z2l(Z2y+vec3(1,0,0)),Z1M.x),mix(Z2l(Z2y+vec3(0,1,0)),Z2l(Z2y+vec3(1,1,0)),Z1M.x),Z1M.y),mix(mix(Z2l(Z2y+vec3(0,0,1)),Z2l(Z2y+vec3(1,0,1)),Z1M.x),mix(Z2l(Z2y+vec3(0,1,1)),Z2l(Z2y+vec3(1,1,1)),Z1M.x),Z1M.y),Z1M.z);}void main(){vec4 Zd=texture2D(Y17,Z5J);if(Zd.a<0.5)discard;vec3 Z3r=Zd.xyz+vec3(0.0, ${WETMAP_MAX_INTENSITY.toFixed(2)},0.0);vec3 Zu=Z5j.xyz,ZG=Z5l.xyz;float Z3J=Z5j.w;vec3 Z3s=Z3r-Zu,ZJ=ZG-Zu;float Z4U=clamp(dot(Z3s,ZJ)/max(dot(ZJ,ZJ),1e-12),0.0,1.0);float Z1k=length(Z3s-ZJ*Z4U);if(Z1k>Z3J*1.35)discard;float Z4m=Z5k.w;float Z3N=Z5l.w;float Z3b=Z3i(Z3r*190.0+Z4m*7.1)*0.62+Z3i(Z3r*470.0+Z4m*3.3)*0.38;float Z4c=Z3J*mix(1.0,0.70+0.62*Z3b,Z3N);float Z4q=1.0-smoothstep(Z4c*0.80,Z4c,Z1k);float Z1h=1.0-smoothstep(0.0,Z4c,Z1k);float Z2H=Z4q*(0.6+0.4*Z1h);gl_FragColor=vec4(Z5k.xyz*Z2H,0.0);}`
interface SurfaceData {
  triUV: Float32Array
  legTris: number
  triCount: number
  active: number
  uvRects: (
    x: number,
    y: number,
    z: number,
    r: number,
    out: [number, number, number, number][],
  ) => [number, number, number, number][]
}

class WetmapBufferManager {
  renderer: THREE.WebGLRenderer
  surface: SurfaceData
  size: number
  legCount: number
  width: number
  height: number
  posRT: THREE.WebGLRenderTarget
  flowRT: THREE.WebGLRenderTarget
  a: THREE.WebGLRenderTarget
  b: THREE.WebGLRenderTarget
  cam: THREE.OrthographicCamera
  bakeShared: Record<string, { value: number }>
  bakeScene: THREE.Scene
  bakeMeshes: THREE.Mesh[]
  dilatedTex?: THREE.Texture
  wetmapTex?: THREE.Texture
  quadScene: THREE.Scene
  boxes: [number, number, number, number][]
  stampScene: THREE.Scene
  stampGeo: THREE.InstancedBufferGeometry
  stampMat: THREE.ShaderMaterial
  attr: Record<string, THREE.BufferAttribute>
  count: number
  maxStamps: number
  take: [number, number]
  wetBound: number
  updateMat: THREE.ShaderMaterial
  _rects: [number, number, number, number][]
  padU: number
  padV: number
  cur?: THREE.WebGLRenderTarget
  prev?: THREE.WebGLRenderTarget
  flowMap?: THREE.Texture

  constructor(
    p_310: THREE.WebGLRenderer,
    p_311: THREE.BufferGeometry,
    p_312: SurfaceData,
    p_313: number,
    p_314: unknown[],
  ) {
    this.renderer = p_310
    this.surface = p_312
    this.size = p_313
    this.legCount = p_314.length
    const v_842 = this.legCount
    this.width = p_313 * v_842
    const v_843 = this.width
    this.height = p_313
    const v_844 = this.height
    const v_845 = (p_315: THREE.MagnificationTextureFilter, p_316: number = v_843, p_317: number = v_844) =>
      new THREE.WebGLRenderTarget(p_316, p_317, {
        type: THREE.HalfFloatType,
        format: THREE.RGBAFormat,
        depthBuffer: false,
        minFilter: p_315,
        magFilter: p_315,
        wrapS: THREE.ClampToEdgeWrapping,
        wrapT: THREE.ClampToEdgeWrapping,
      })
    this.posRT = v_845(THREE.NearestFilter)
    this.flowRT = v_845(THREE.LinearFilter, v_843 / 2, v_844 / 2)
    this.a = v_845(THREE.LinearFilter)
    this.b = v_845(THREE.LinearFilter)
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    this.bakeShared = {
      Y12: {
        value: 0,
      },
      Y1H: {
        value: p_313,
      },
    }
    this.bakeScene = new THREE.Scene()
    this.bakeMeshes = (p_314 as { matrix: THREE.Matrix4; rig: Record<string, { value: unknown }> }[]).map(
      (p_318, p_319: number) => {
        const v_851 = new THREE.Mesh(
          p_311,
          new THREE.ShaderMaterial({
            vertexShader: GLSL_WETMAP_DILATE_VERT,
            fragmentShader: GLSL_WETMAP_DILATE_FRAG,
            side: THREE.DoubleSide,
            depthTest: false,
            depthWrite: false,
            uniforms: {
              ...this.bakeShared,
              ...p_318.rig,
              Y1: {
                value: new THREE.Vector2(1 / v_842, p_319 / v_842),
              },
            },
          }),
        )
        v_851.frustumCulled = false
        v_851.matrixAutoUpdate = false
        v_851.userData.source = p_318.matrix
        this.bakeScene.add(v_851)
        return v_851
      },
    )
    this.updateMat = new THREE.ShaderMaterial({
      vertexShader: GLSL_WETMAP_BLIT_VERT,
      fragmentShader: GLSL_WETMAP_PINGPONG_FRAG,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        Y18: {
          value: null,
        },
        Y17: {
          value: this.posRT.texture,
        },
        YE: {
          value: this.flowRT.texture,
        },
        Y1G: {
          value: new THREE.Vector2(1 / v_843, 1 / v_844),
        },
        YF: {
          value: new THREE.Vector2(1 / v_842, 1),
        },
        Yo: {
          value: 0,
        },
        Yn: {
          value: 1 / 70,
        },
        Y1B: {
          value: 0.22,
        },
        Ym: {
          value: 0.05,
        },
        Y1P: {
          value: (p_313 / 1024) * 2.2,
        },
        YR: {
          value: [new THREE.Vector4(1, 1, 0, 0), new THREE.Vector4(1, 1, 0, 0)],
        },
      },
    })
    this.quadScene = new THREE.Scene()
    const v_846 = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.updateMat)
    v_846.frustumCulled = false
    this.quadScene.add(v_846)
    this.maxStamps = 768
    const v_847 = new THREE.InstancedBufferGeometry()
    v_847.index = new THREE.PlaneGeometry(2, 2).index
    v_847.setAttribute('position', new THREE.PlaneGeometry(2, 2).attributes.position)
    this.attr = {}
    for (const v_852 of ['aRect', 'aA', 'aB', 'aAmt']) {
      const v_853 = new THREE.InstancedBufferAttribute(new Float32Array(this.maxStamps * 4), 4)
      v_853.setUsage(THREE.DynamicDrawUsage)
      v_847.setAttribute(v_852, v_853)
      this.attr[v_852] = v_853
    }
    v_847.instanceCount = 0
    this.stampGeo = v_847
    this.stampMat = new THREE.ShaderMaterial({
      vertexShader: GLSL_SPLASH_PARTICLES_VERT,
      fragmentShader: GLSL_SPLASH_PARTICLES_FRAG,
      uniforms: {
        Y17: {
          value: this.posRT.texture,
        },
      },
      depthTest: false,
      depthWrite: false,
      transparent: true,
      blending: THREE.CustomBlending,
      blendEquation: THREE.AddEquation,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
    })
    this.stampScene = new THREE.Scene()
    const v_848 = new THREE.Mesh(v_847, this.stampMat)
    v_848.frustumCulled = false
    this.stampScene.add(v_848)
    this.count = 0
    this.take = [1, 1]
    this.wetBound = 0
    this.boxes = p_314.map((_p_320: unknown, p_321: number) => {
      let v_854 = 1
      let v_855 = 1
      let v_856 = 0
      let v_857 = 0
      const v_858 = p_312.triUV
      const v_859 = p_321 === 0 ? 0 : p_312.legTris
      const v_860 = p_321 === 0 ? Math.min(p_312.triCount, p_312.legTris) : p_312.triCount
      for (let v_863 = v_859; v_863 < v_860; v_863++) {
        v_854 = Math.min(v_854, v_858[v_863 * 4])
        v_855 = Math.min(v_855, v_858[v_863 * 4 + 1])
        v_856 = Math.max(v_856, v_858[v_863 * 4 + 2])
        v_857 = Math.max(v_857, v_858[v_863 * 4 + 3])
      }
      const v_861 = Math.max(0, Math.floor(v_854 * v_843) - 6)
      const v_862 = Math.max(0, Math.floor(v_855 * v_844) - 6)
      return [
        v_861,
        v_862,
        Math.min(v_843, Math.ceil(v_856 * v_843) + 6) - v_861,
        Math.min(v_844, Math.ceil(v_857 * v_844) + 6) - v_862,
      ]
    })
    this._rects = []
    this.padU = 3 / v_843
    this.padV = 3 / v_844
    const v_849 = p_310.getClearColor(new THREE.Color())
    const v_850 = p_310.getClearAlpha()
    p_310.setClearColor(0, 0)
    for (const v_864 of [this.a, this.b]) {
      p_310.setRenderTarget(v_864)
      p_310.clear()
    }
    p_310.setRenderTarget(null)
    p_310.setClearColor(v_849, v_850)
    this.bake()
  }
  get texture() {
    return this.a.texture
  }
  setLegWater(p_322: number, p_323: WaterInteractionConfig) {
    this.updateMat.uniforms.YR.value[p_322].set(p_323.soak, p_323.wick, p_323.shed || 0, 0)
    this.take[p_322] = p_323.take
  }
  bake(p_324 = true) {
    const v_865 = this.renderer
    for (const v_868 of this.bakeMeshes) {
      v_868.matrix.copy(v_868.userData.source)
      v_868.matrixWorldNeedsUpdate = true
    }
    const v_866 = v_865.getClearColor(new THREE.Color())
    const v_867 = v_865.getClearAlpha()
    v_865.setClearColor(0, 0)
    this.bakeShared.Y12.value = 0
    v_865.setRenderTarget(this.posRT)
    v_865.clear()
    v_865.render(this.bakeScene, this.cam)
    if (p_324) {
      this.bakeShared.Y12.value = 1
      this.bakeShared.Y1H.value = this.size / 2
      v_865.setRenderTarget(this.flowRT)
      v_865.clear()
      v_865.render(this.bakeScene, this.cam)
      this.bakeShared.Y1H.value = this.size
    }
    v_865.setRenderTarget(null)
    v_865.setClearColor(v_866, v_867)
  }
  stamp(
    p_325: number,
    p_326: number,
    p_327: number,
    p_328: number,
    p_329: number,
    p_330 = 0.9,
    p_331 = 0,
    p_332 = 1,
    p_333: number = p_325,
    p_334: number = p_326,
    p_335: number = p_327,
  ) {
    this.wetBound = Math.min(3.4, this.wetBound + p_329 * 1.5 + p_330 + 0.2)
    const v_869 = (p_325 + p_333) / 2
    const v_870 = (p_326 + p_334) / 2
    const v_871 = (p_327 + p_335) / 2
    const v_872 = p_328 * 1.4 + Math.hypot(p_333 - p_325, p_334 - p_326, p_335 - p_327) / 2
    const v_873 = this.surface.uvRects(v_869, v_870, v_871, v_872, this._rects)
    const v_874 = Math.random() * 100
    for (const v_875 of v_873) {
      if (this.count >= this.maxStamps) {
        return
      }
      const v_876 = this.count++ * 4
      this.attr.aRect.array.set(
        [v_875[0] - this.padU, v_875[1] - this.padV, v_875[2] + this.padU, v_875[3] + this.padV],
        v_876,
      )
      this.attr.aA.array.set([p_325, p_326, p_327, p_328], v_876)
      this.attr.aB.array.set([p_333, p_334, p_335, p_332], v_876)
      this.attr.aAmt.array.set([p_329 * this.take[v_875[0] >= 0.5 ? 1 : 0], p_330, p_331, v_874], v_876)
    }
  }
  update(p_336: number) {
    const v_877 = this.renderer
    if (this.wetBound <= 0 && this.count === 0) {
      return
    }
    this.wetBound -= this.updateMat.uniforms.Yn.value * p_336
    this.updateMat.uniforms.Y18.value = this.a.texture
    this.updateMat.uniforms.Yo.value = p_336
    const v_878 = this.surface.active > this.surface.legTris ? this.legCount : 1
    this.b.scissorTest = true
    for (let v_879 = 0; v_879 < v_878; v_879++) {
      this.b.scissor.set(...this.boxes[v_879])
      v_877.setRenderTarget(this.b)
      v_877.render(this.quadScene, this.cam)
    }
    this.b.scissorTest = false
    v_877.setRenderTarget(this.b)
    if (this.count > 0) {
      for (const v_880 of Object.values(this.attr)) {
        v_880.needsUpdate = true
        v_880.clearUpdateRanges()
        v_880.addUpdateRange(0, this.count * 4)
      }
      this.stampGeo.instanceCount = this.count
      v_877.render(this.stampScene, this.cam)
      this.count = 0
    }
    v_877.setRenderTarget(null)
    ;[this.a, this.b] = [this.b, this.a]
  }
  clear() {
    this.wetBound = 0
    const v_881 = this.renderer
    const v_882 = v_881.getClearColor(new THREE.Color())
    const v_883 = v_881.getClearAlpha()
    v_881.setClearColor(0, 0)
    for (const v_884 of [this.a, this.b]) {
      v_881.setRenderTarget(v_884)
      v_881.clear()
    }
    v_881.setRenderTarget(null)
    v_881.setClearColor(v_882, v_883)
    this.count = 0
  }
}

export {
  GLSL_SPLASH_PARTICLES_FRAG,
  GLSL_SPLASH_PARTICLES_VERT,
  GLSL_WETMAP_BLIT_VERT,
  GLSL_WETMAP_DILATE_FRAG,
  GLSL_WETMAP_DILATE_VERT,
  GLSL_WETMAP_PINGPONG_FRAG,
  THREE,
  WETMAP_MAX_INTENSITY,
  WetmapBufferManager,
}
