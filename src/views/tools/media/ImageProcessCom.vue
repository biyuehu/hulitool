<template>
  <div style="display: flex; flex-direction: column; gap: 12px;">
    <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
      <mdui-button variant="filled" icon="file_upload" @click="triggerUpload">上传图片</mdui-button>
      <input ref="fileInputRef" type="file" accept="image/*" style="display: none;" @change="onFileChange">
    </div>

    <mdui-card v-if="sourceImg" style="width: 100%; padding: 16px;">
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <div>
          <strong>原始尺寸：</strong>{{ srcWidth }} × {{ srcHeight }} px | <strong>大小：</strong>{{
            formatBytes(srcBytes)
          }}
        </div>

        <div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: center;">
          <mdui-select
            label="裁切比例"
            :value="cropRatio"
            @change="
              cropRatio = ($event.target as HTMLInputElement).value as CropRatioKey;
              renderCanvas();
            "
            style="width: 140px;"
          >
            <mdui-menu-item value="original">原比例</mdui-menu-item>
            <mdui-menu-item value="1:1">1:1</mdui-menu-item>
            <mdui-menu-item value="16:9">16:9</mdui-menu-item>
            <mdui-menu-item value="4:3">4:3</mdui-menu-item>
            <mdui-menu-item value="3:2">3:2</mdui-menu-item>
          </mdui-select>

          <mdui-select
            label="导出格式"
            :value="format"
            @change="
              format = ($event.target as HTMLInputElement).value as OutputFormat;
              renderCanvas();
            "
            style="width: 140px;"
          >
            <mdui-menu-item value="image/webp">WebP</mdui-menu-item>
            <mdui-menu-item value="image/jpeg">JPEG</mdui-menu-item>
            <mdui-menu-item value="image/png">PNG</mdui-menu-item>
          </mdui-select>

          <mdui-text-field
            style="width: 120px;"
            type="number"
            label="宽度 (px)"
            :value="String(targetWidth)"
            @input="onWidthInput(Number(($event.target as HTMLInputElement).value))"
          ></mdui-text-field>

          <mdui-text-field
            style="width: 120px;"
            type="number"
            label="高度 (px)"
            :value="String(targetHeight)"
            @input="onHeightInput(Number(($event.target as HTMLInputElement).value))"
          ></mdui-text-field>

          <mdui-checkbox :checked="keepAspect" @change="keepAspect = ($event.target as HTMLInputElement).checked">
            锁定比例
          </mdui-checkbox>
        </div>

        <div v-if="format !== 'image/png'" style="display: flex; align-items: center; gap: 12px;">
          <span>质量：{{ Math.round(quality * 100) }}%</span>
          <input
            type="range"
            min="0.1"
            max="1"
            step="0.05"
            :value="quality"
            @input="
              quality = Number(($event.target as HTMLInputElement).value);
              renderCanvas();
            "
          >
        </div>

        <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
          <mdui-button variant="filled" icon="download" :disabled="!previewUrl" @click="downloadResult">
            导出图片
          </mdui-button>
          <span v-if="outBytes > 0">
            输出大小：{{ formatBytes(outBytes) }}
            <span v-if="srcBytes > 0">（{{ Math.round((outBytes / srcBytes) * 100) }}%）</span>
          </span>
        </div>

        <img
          v-if="previewUrl"
          :src="previewUrl"
          alt="处理后预览"
          style="max-width: 100%; max-height: 460px; object-fit: contain; border: 1px solid rgb(var(--mdui-color-outline-variant));"
        >
      </div>
    </mdui-card>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { computeAspectCropRect, computeScaledHeight, computeScaledWidth, formatBytes } from '@/core/image'
import { generateRandomString } from '@/core/random'
import { tipError } from '@/utils/browser'

type CropRatioKey = 'original' | '1:1' | '16:9' | '4:3' | '3:2'
type OutputFormat = 'image/webp' | 'image/jpeg' | 'image/png'

const RATIO_MAP: Record<CropRatioKey, [number, number]> = {
  original: [0, 0],
  '1:1': [1, 1],
  '16:9': [16, 9],
  '4:3': [4, 3],
  '3:2': [3, 2],
}

const EXT_MAP: Record<OutputFormat, string> = {
  'image/webp': 'webp',
  'image/jpeg': 'jpg',
  'image/png': 'png',
}

const fileInputRef = ref<HTMLInputElement>()
const sourceImg = ref<HTMLImageElement | null>(null)
const srcWidth = ref(0)
const srcHeight = ref(0)
const srcBytes = ref(0)
const targetWidth = ref(0)
const targetHeight = ref(0)
const keepAspect = ref(true)
const cropRatio = ref<CropRatioKey>('original')
const format = ref<OutputFormat>('image/webp')
const quality = ref(0.85)
const previewUrl = ref('')
const outBytes = ref(0)

const revokePreview = (): void => {
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
}

const renderCanvas = (): void => {
  const img = sourceImg.value
  if (!img || targetWidth.value <= 0 || targetHeight.value <= 0) return
  const [rw, rh] = RATIO_MAP[cropRatio.value]
  const crop = computeAspectCropRect(img.naturalWidth, img.naturalHeight, rw, rh)
  const canvas = document.createElement('canvas')
  canvas.width = targetWidth.value
  canvas.height = targetHeight.value
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.drawImage(img, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, canvas.width, canvas.height)
  canvas.toBlob(
    (blob) => {
      if (!blob) return
      revokePreview()
      previewUrl.value = URL.createObjectURL(blob)
      outBytes.value = blob.size
    },
    format.value,
    quality.value,
  )
}

const onWidthInput = (w: number): void => {
  targetWidth.value = w
  if (keepAspect.value && srcWidth.value > 0 && w > 0) {
    targetHeight.value = computeScaledHeight(srcWidth.value, srcHeight.value, w)
  }
  renderCanvas()
}

const onHeightInput = (h: number): void => {
  targetHeight.value = h
  if (keepAspect.value && srcHeight.value > 0 && h > 0) {
    targetWidth.value = computeScaledWidth(srcWidth.value, srcHeight.value, h)
  }
  renderCanvas()
}

const triggerUpload = (): void => {
  if (fileInputRef.value) fileInputRef.value.click()
}

const onFileChange = (event: Event): void => {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  srcBytes.value = file.size
  const objectUrl = URL.createObjectURL(file)
  const img = new Image()
  img.onload = () => {
    URL.revokeObjectURL(objectUrl)
    sourceImg.value = img
    srcWidth.value = img.naturalWidth
    srcHeight.value = img.naturalHeight
    targetWidth.value = img.naturalWidth
    targetHeight.value = img.naturalHeight
    renderCanvas()
  }
  img.onerror = () => {
    URL.revokeObjectURL(objectUrl)
    tipError('图片读取失败，请确认文件格式')
  }
  img.src = objectUrl
}

const downloadResult = (): void => {
  if (!previewUrl.value) return
  const a = document.createElement('a')
  a.href = previewUrl.value
  a.download = `image_${generateRandomString(6)}.${EXT_MAP[format.value]}`
  a.click()
}

onBeforeUnmount(revokePreview)
</script>
