<template>
  <div class="color-page">
    <div class="action-bar">
      <mdui-button variant="filled" icon="shuffle" @click="applyHex(randomColor())">随机一色</mdui-button>
      <mdui-button variant="elevated" icon="content_copy" @click="copyContent(hex)">复制 HEX</mdui-button>
      <mdui-button variant="elevated" icon="content_copy" @click="copyContent(hslText)">复制 HSL</mdui-button>
      <mdui-button v-if="hasEyeDropper" variant="tonal" icon="colorize" @click="pickScreenColor">屏幕取色</mdui-button>
      <mdui-button variant="tonal" icon="image" @click="triggerUpload">从图片取色</mdui-button>
      <input ref="fileInputRef" type="file" accept="image/*" class="hidden-input" @change="onFileChange">
    </div>

    <div class="rgb-row">
      <mdui-text-field
        label="十六进制 (HEX)"
        :value="hex"
        @input="onHexInput(($event.target as HTMLInputElement).value)"
      ></mdui-text-field>
      <mdui-text-field
        label="R"
        type="number"
        :value="String(rgb.r)"
        @input="onRgbInput('r', Number(($event.target as HTMLInputElement).value))"
      ></mdui-text-field>
      <mdui-text-field
        label="G"
        type="number"
        :value="String(rgb.g)"
        @input="onRgbInput('g', Number(($event.target as HTMLInputElement).value))"
      ></mdui-text-field>
      <mdui-text-field
        label="B"
        type="number"
        :value="String(rgb.b)"
        @input="onRgbInput('b', Number(($event.target as HTMLInputElement).value))"
      ></mdui-text-field>
    </div>

    <mdui-card class="panel-card">
      <div class="card-stack">
        <div><strong>HSL：</strong>{{ hslText }}</div>
        <div>
          <strong>WCAG 对比度：</strong>
          <span>白底 {{ whiteContrast }}:1（{{ whiteContrast >= 4.5 ? 'AA 通过' : 'AA 未达标' }}）</span>
          <span> | </span>
          <span>黑底 {{ blackContrast }}:1（{{ blackContrast >= 4.5 ? 'AA 通过' : 'AA 未达标' }}）</span>
        </div>
      </div>
    </mdui-card>

    <mdui-card
      class="panel-card drop-zone"
      :class="{ dragging: isDragging }"
      @dragover.prevent="isDragging = true"
      @dragleave.prevent="isDragging = false"
      @drop.prevent="onDrop"
      @paste="onPaste"
    >
      <div class="extract-header">
        <strong>图片取色与主色板提取</strong>
        <div class="extract-actions">
          <span v-if="hoverHex" class="hover-chip">
            <span class="hover-dot" :style="{ backgroundColor: hoverHex }"></span>
            {{ hoverHex }}
          </span>
          <mdui-button v-if="hasImage" variant="text" @click="clearImage">清除图片</mdui-button>
        </div>
      </div>

      <button v-if="!hasImage" type="button" class="empty-drop" @click="triggerUpload">
        点击上传、拖拽图片到此区域，或按 Ctrl+V 粘贴图片（支持点击像素吸管取色与自动提取主色）
      </button>

      <div v-show="hasImage" class="canvas-wrap">
        <canvas
          ref="canvasRef"
          class="picker-canvas"
          @mousemove="onCanvasHover"
          @mouseleave="hoverHex = ''"
          @click="onCanvasPick"
        ></canvas>
      </div>

      <div v-if="extractedColors.length > 0" class="palette-section">
        <strong class="section-label">提取主色（点击应用并查看配色）</strong>
        <div class="swatch-row">
          <button
            v-for="item in extractedColors"
            :key="item.hex"
            type="button"
            class="swatch"
            :style="{ backgroundColor: item.hex }"
            @click="applyHex(item.hex)"
          >
            {{ item.hex }} ({{ Math.round(item.ratio * 100) }}%)
          </button>
        </div>
      </div>
    </mdui-card>

    <mdui-card class="panel-card">
      <div class="card-stack">
        <div>
          <strong class="section-label">互补色</strong>
          <button
            type="button"
            class="swatch"
            :style="{ backgroundColor: palettes.complement }"
            @click="applyHex(palettes.complement)"
          >
            {{ palettes.complement }}
          </button>
        </div>
        <div>
          <strong class="section-label">类似色</strong>
          <div class="swatch-row">
            <button
              v-for="c in palettes.analogous"
              :key="`a-${c}`"
              type="button"
              class="swatch"
              :style="{ backgroundColor: c }"
              @click="applyHex(c)"
            >
              {{ c }}
            </button>
          </div>
        </div>
        <div>
          <strong class="section-label">三等分色</strong>
          <div class="swatch-row">
            <button
              v-for="c in palettes.triad"
              :key="`t-${c}`"
              type="button"
              class="swatch"
              :style="{ backgroundColor: c }"
              @click="applyHex(c)"
            >
              {{ c }}
            </button>
          </div>
        </div>
      </div>
    </mdui-card>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import {
  contrastRatio,
  type ExtractedColor,
  extractDominantColors,
  generatePalettes,
  hexToRgb,
  rgbToHex,
  rgbToHsl,
} from '@/core/color'
import { randomColor } from '@/core/random'
import { copyContent } from '@/utils/browser'

interface EyeDropperInstance {
  open: () => Promise<{ sRGBHex: string }>
}

type EyeDropperWindow = Window & {
  EyeDropper?: new () => EyeDropperInstance
}

const hex = ref<string>(randomColor())
const initialRgb = hexToRgb(hex.value) ?? { r: 0, g: 0, b: 0 }
const rgb = reactive({ r: initialRgb.r, g: initialRgb.g, b: initialRgb.b })

const fileInputRef = ref<HTMLInputElement | null>(null)
const canvasRef = ref<HTMLCanvasElement | null>(null)
const hasImage = ref(false)
const isDragging = ref(false)
const hoverHex = ref('')
const extractedColors = ref<ExtractedColor[]>([])
const hasEyeDropper = 'EyeDropper' in window

const prevBg = document.body.style.backgroundColor
document.body.style.backgroundColor = hex.value

const applyHex = (nextHex: string): void => {
  hex.value = nextHex
  document.body.style.backgroundColor = nextHex
  const parsed = hexToRgb(nextHex)
  if (parsed) {
    rgb.r = parsed.r
    rgb.g = parsed.g
    rgb.b = parsed.b
  }
}

const onHexInput = (val: string): void => applyHex(val)

const onRgbInput = (channel: 'r' | 'g' | 'b', val: number): void => {
  rgb[channel] = Math.min(255, Math.max(0, Number.isNaN(val) ? 0 : val))
  const nextHex = rgbToHex(rgb.r, rgb.g, rgb.b)
  hex.value = nextHex
  document.body.style.backgroundColor = nextHex
}

const triggerUpload = (): void => {
  if (fileInputRef.value) fileInputRef.value.click()
}

const loadImageFile = (file: File): void => {
  if (!file.type.startsWith('image/')) return
  const url = URL.createObjectURL(file)
  const img = new Image()
  img.onload = async (): Promise<void> => {
    hasImage.value = true
    await nextTick()
    const canvas = canvasRef.value
    if (!canvas) {
      URL.revokeObjectURL(url)
      return
    }
    const maxEdge = 640
    const scale = Math.min(1, maxEdge / Math.max(img.naturalWidth, img.naturalHeight))
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale))
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale))
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (ctx) {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data
      extractedColors.value = extractDominantColors(data, 8)
      if (extractedColors.value.length > 0) applyHex(extractedColors.value[0].hex)
    }
    URL.revokeObjectURL(url)
  }
  img.onerror = (): void => URL.revokeObjectURL(url)
  img.src = url
}

const onFileChange = (event: Event): void => {
  const input = event.target as HTMLInputElement
  const file = input.files ? input.files[0] : void 0
  if (file) loadImageFile(file)
  input.value = ''
}

const onDrop = (event: DragEvent): void => {
  isDragging.value = false
  const file = event.dataTransfer && event.dataTransfer.files.length > 0 ? event.dataTransfer.files[0] : void 0
  if (file) loadImageFile(file)
}

const onPaste = (event: ClipboardEvent): void => {
  const items = event.clipboardData ? Array.from(event.clipboardData.items) : []
  const imgItem = items.find((item) => item.type.startsWith('image/'))
  const file = imgItem ? imgItem.getAsFile() : null
  if (file) loadImageFile(file)
}

const readCanvasHexAt = (event: MouseEvent): string => {
  const canvas = canvasRef.value
  if (!canvas) return ''
  const rect = canvas.getBoundingClientRect()
  if (rect.width === 0 || rect.height === 0) return ''
  const x = Math.min(
    canvas.width - 1,
    Math.max(0, Math.floor(((event.clientX - rect.left) / rect.width) * canvas.width)),
  )
  const y = Math.min(
    canvas.height - 1,
    Math.max(0, Math.floor(((event.clientY - rect.top) / rect.height) * canvas.height)),
  )
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return ''
  const pixel = ctx.getImageData(x, y, 1, 1).data
  return rgbToHex(pixel[0], pixel[1], pixel[2])
}

const onCanvasHover = (event: MouseEvent): void => {
  hoverHex.value = readCanvasHexAt(event)
}

const onCanvasPick = (event: MouseEvent): void => {
  const picked = readCanvasHexAt(event)
  if (picked) applyHex(picked)
}

const clearImage = (): void => {
  hasImage.value = false
  hoverHex.value = ''
  extractedColors.value = []
}

const pickScreenColor = async (): Promise<void> => {
  const EyeDropperCtor = (window as EyeDropperWindow).EyeDropper
  if (!EyeDropperCtor) return
  try {
    const res = await new EyeDropperCtor().open()
    applyHex(res.sRGBHex)
  } catch {
    // User cancelled screen picker
  }
}

onMounted(() => {
  window.addEventListener('paste', onPaste)
})

onBeforeUnmount(() => {
  document.body.style.backgroundColor = prevBg
  window.removeEventListener('paste', onPaste)
})

const hsl = computed(() => rgbToHsl(rgb.r, rgb.g, rgb.b))
const hslText = computed(() => `hsl(${hsl.value.h}, ${hsl.value.s}%, ${hsl.value.l}%)`)
const whiteContrast = computed(() => contrastRatio(rgb, { r: 255, g: 255, b: 255 }))
const blackContrast = computed(() => contrastRatio(rgb, { r: 0, g: 0, b: 0 }))
const palettes = computed(() => generatePalettes(rgb.r, rgb.g, rgb.b))
</script>

<style scoped>
.color-page {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.action-bar {
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
}

.hidden-input {
  display: none;
}

.rgb-row {
  display: grid;
  grid-template-columns: 2fr repeat(3, 1fr);
  gap: 10px;
}

.panel-card {
  width: 100%;
  padding: 16px;
}

.card-stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.section-label {
  display: block;
  margin-bottom: 6px;
}

.swatch-row {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.swatch {
  border: 1px solid rgba(0, 0, 0, 0.2);
  border-radius: 6px;
  padding: 8px 14px;
  cursor: pointer;
  color: #fff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.7);
  font-family: monospace;
}

.drop-zone.dragging {
  outline: 2px dashed rgb(var(--mdui-color-primary));
}

.extract-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.extract-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.hover-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: monospace;
  font-size: 13px;
}

.hover-dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 1px solid rgba(0, 0, 0, 0.25);
}

.empty-drop {
  width: 100%;
  padding: 20px;
  border-radius: 8px;
  border: 1px dashed rgba(var(--mdui-color-outline), 0.6);
  background: transparent;
  color: inherit;
  text-align: center;
  cursor: pointer;
  opacity: 0.8;
  font-size: 14px;
}

.canvas-wrap {
  display: flex;
  justify-content: center;
  background: rgba(var(--mdui-color-surface-variant), 0.2);
  border-radius: 8px;
  padding: 8px;
}

.picker-canvas {
  max-width: 100%;
  max-height: 360px;
  cursor: crosshair;
  border-radius: 4px;
}

.palette-section {
  margin-top: 12px;
}
</style>
