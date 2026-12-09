<template>
  <div style="display: flex; flex-direction: column; gap: 12px;">
    <mdui-text-field
      label="十六进制"
      rows="3"
      :value="msg_before"
      @input="msg_before = ($event.target as HTMLInputElement).value"
    ></mdui-text-field>
    <div style="display: flex; gap: 10px;">
      <mdui-text-field
        label="R"
        type="number"
        :value="String(rgb.r)"
        @input="rgb.r = Number(($event.target as HTMLInputElement).value)"
      ></mdui-text-field>
      <mdui-text-field
        label="G"
        type="number"
        :value="String(rgb.g)"
        @input="rgb.g = Number(($event.target as HTMLInputElement).value)"
      ></mdui-text-field>
      <mdui-text-field
        label="B"
        type="number"
        :value="String(rgb.b)"
        @input="rgb.b = Number(($event.target as HTMLInputElement).value)"
      ></mdui-text-field>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, reactive, ref, watch } from 'vue'
import { randomColor } from '@/core/random'

const rgbToHex = (r: number, g: number, b: number): string =>
  `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`

const hexToRgb = (hex: string) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result ? { r: parseInt(result[1], 16), g: parseInt(result[2], 16), b: parseInt(result[3], 16) } : null
}

const msg_before = ref<string>(randomColor()),
  rgb = reactive(hexToRgb(msg_before.value) as { r: number; g: number; b: number })

const prevBg = document.body.style.backgroundColor
document.body.style.backgroundColor = msg_before.value
onBeforeUnmount(() => {
  document.body.style.backgroundColor = prevBg
})
watch(msg_before, () => {
  const prevBg = document.body.style.backgroundColor
  document.body.style.backgroundColor = msg_before.value
  onBeforeUnmount(() => {
    document.body.style.backgroundColor = prevBg
  })
  const rgb2 = hexToRgb(msg_before.value)
  if (rgb2 !== null) {
    rgb.r = rgb2.r
    rgb.g = rgb2.g
    rgb.b = rgb2.b
  }
})
watch(rgb, () => {
  document.body.style.backgroundColor = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`
  msg_before.value = rgbToHex(rgb.r, rgb.g, rgb.b)
})
</script>
