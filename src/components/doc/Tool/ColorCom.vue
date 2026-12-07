<template>
  <div :style="`:root{--background-color2: red;}`">
    <div class="mdui-textfield mdui-textfield-not-empty">
      <label class="mdui-textfield-label">十六进制</label>
      <textarea v-model="msg_before" rows="5" class="mdui-textfield-input"></textarea>
    </div>

    <div class="mdui-textfield mdui-textfield-not-empty">
      <label class="mdui-textfield-label">RGB</label>
      <textarea v-model="rgb.r" rows="1" type="number" class="mdui-textfield-input"></textarea>
      <textarea v-model="rgb.g" rows="1" type="number" class="mdui-textfield-input"></textarea>
      <textarea v-model="rgb.b" rows="1" type="number" class="mdui-textfield-input"></textarea>
    </div>
  </div>
</template>

<style scoped>
:root {
  --background-color: var(--background-color2);
}
</style>

<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import { randomColor } from '@/function'

const rgbToHex = (r: number, g: number, b: number): string =>
  `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`

const hexToRgb = (hex: string) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result ? { r: parseInt(result[1], 16), g: parseInt(result[2], 16), b: parseInt(result[3], 16) } : null
}

const msg_before = ref<string>(randomColor()),
  rgb = reactive(hexToRgb(msg_before.value) as { r: number; g: number; b: number })

document.body.style.backgroundColor = msg_before.value
watch(msg_before, () => {
  document.body.style.backgroundColor = msg_before.value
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
