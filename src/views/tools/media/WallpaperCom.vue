<template>
  <div style="display: flex; flex-direction: column; gap: 14px;">
    <div style="display: flex; flex-wrap: wrap; gap: 8px;">
      <mdui-chip
        v-for="p in SIZE_PRESETS"
        :key="p.label"
        @click="
          width = p.w;
          height = p.h;
          renderPreview();
        "
      >
        {{ p.label }} ({{ p.w }}×{{ p.h }})
      </mdui-chip>
    </div>

    <div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: center;">
      <mdui-select
        label="背景类型"
        :value="bgType"
        @change="
          bgType = ($event.target as HTMLInputElement).value as BgType;
          renderPreview();
        "
        style="width: 140px;"
      >
        <mdui-menu-item value="solid">纯色</mdui-menu-item>
        <mdui-menu-item value="linear">线性渐变</mdui-menu-item>
        <mdui-menu-item value="radial">径向渐变</mdui-menu-item>
        <mdui-menu-item value="grid">细网格</mdui-menu-item>
        <mdui-menu-item value="dots">点阵</mdui-menu-item>
      </mdui-select>

      <mdui-text-field
        style="width: 110px;"
        type="number"
        label="宽度"
        :value="String(width)"
        @input="
          width = Math.max(16, Number(($event.target as HTMLInputElement).value));
          renderPreview();
        "
      ></mdui-text-field>
      <mdui-text-field
        style="width: 110px;"
        type="number"
        label="高度"
        :value="String(height)"
        @input="
          height = Math.max(16, Number(($event.target as HTMLInputElement).value));
          renderPreview();
        "
      ></mdui-text-field>

      <label style="display: flex; align-items: center; gap: 6px;">
        <span>主色</span>
        <input
          type="color"
          :value="color1"
          @input="
            color1 = ($event.target as HTMLInputElement).value;
            renderPreview();
          "
        >
      </label>
      <label v-if="bgType !== 'solid'" style="display: flex; align-items: center; gap: 6px;">
        <span>辅色</span>
        <input
          type="color"
          :value="color2"
          @input="
            color2 = ($event.target as HTMLInputElement).value;
            renderPreview();
          "
        >
      </label>
      <mdui-text-field
        style="flex: 1; min-width: 180px;"
        label="中心文字（可选，如 1920×1080）"
        :value="overlayText"
        @input="
          overlayText = ($event.target as HTMLInputElement).value;
          renderPreview();
        "
      ></mdui-text-field>
    </div>

    <div style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap;">
      <mdui-button variant="filled" icon="download" @click="exportImage('image/png', 'png')">导出 PNG</mdui-button>
      <mdui-button variant="elevated" icon="download" @click="exportImage('image/webp', 'webp')">导出 WebP</mdui-button>
    </div>

    <mdui-card style="width: 100%; padding: 16px; display: flex; justify-content: center;">
      <canvas ref="canvasRef" style="max-width: 100%; max-height: 440px; border-radius: 6px;"></canvas>
    </mdui-card>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { generateRandomString } from '@/core/random'

type BgType = 'solid' | 'linear' | 'radial' | 'grid' | 'dots'

const SIZE_PRESETS = [
  { label: '1080P', w: 1920, h: 1080 },
  { label: '2K', w: 2560, h: 1440 },
  { label: '手机壁纸', w: 1080, h: 2400 },
  { label: '头像', w: 512, h: 512 },
]

const bgType = ref<BgType>('linear')
const width = ref(1280)
const height = ref(720)
const color1 = ref('#00bcd4')
const color2 = ref('#3f51b5')
const overlayText = ref('')
const canvasRef = ref<HTMLCanvasElement>()

const renderPreview = (): void => {
  const canvas = canvasRef.value
  if (!canvas) return
  canvas.width = width.value
  canvas.height = height.value
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  if (bgType.value === 'solid') {
    ctx.fillStyle = color1.value
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  } else if (bgType.value === 'linear') {
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height)
    grad.addColorStop(0, color1.value)
    grad.addColorStop(1, color2.value)
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  } else if (bgType.value === 'radial') {
    const grad = ctx.createRadialGradient(
      canvas.width / 2,
      canvas.height / 2,
      0,
      canvas.width / 2,
      canvas.height / 2,
      Math.max(canvas.width, canvas.height) * 0.7,
    )
    grad.addColorStop(0, color1.value)
    grad.addColorStop(1, color2.value)
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  } else if (bgType.value === 'grid') {
    ctx.fillStyle = color1.value
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.strokeStyle = color2.value
    ctx.lineWidth = 1
    const step = 32
    ctx.beginPath()
    for (let x = 0; x <= canvas.width; x += step) {
      ctx.moveTo(x, 0)
      ctx.lineTo(x, canvas.height)
    }
    for (let y = 0; y <= canvas.height; y += step) {
      ctx.moveTo(0, y)
      ctx.lineTo(canvas.width, y)
    }
    ctx.stroke()
  } else {
    ctx.fillStyle = color1.value
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = color2.value
    const step = 28
    for (let x = step / 2; x < canvas.width; x += step) {
      for (let y = step / 2; y < canvas.height; y += step) {
        ctx.beginPath()
        ctx.arc(x, y, 2.5, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }

  if (overlayText.value.trim().length > 0) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)'
    ctx.font = `600 ${Math.max(20, Math.round(Math.min(canvas.width, canvas.height) * 0.08))}px sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(overlayText.value, canvas.width / 2, canvas.height / 2)
  }
}

const exportImage = (mime: string, ext: string): void => {
  const canvas = canvasRef.value
  if (!canvas) return
  canvas.toBlob(
    (blob) => {
      if (!blob) return
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `wallpaper_${width.value}x${height.value}_${generateRandomString(4)}.${ext}`
      a.click()
      URL.revokeObjectURL(url)
    },
    mime,
    0.92,
  )
}

onMounted(renderPreview)
</script>
