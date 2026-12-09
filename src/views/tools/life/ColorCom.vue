<template>
  <div style="display: flex; flex-direction: column; gap: 14px;">
    <div style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap;">
      <mdui-button variant="filled" icon="shuffle" @click="applyHex(randomColor())">随机一色</mdui-button>
      <mdui-button variant="elevated" icon="content_copy" @click="copyContent(hex)">复制 HEX</mdui-button>
      <mdui-button variant="elevated" icon="content_copy" @click="copyContent(hslText)">复制 HSL</mdui-button>
    </div>

    <mdui-text-field
      label="十六进制 (HEX)"
      :value="hex"
      @input="onHexInput(($event.target as HTMLInputElement).value)"
    ></mdui-text-field>

    <div style="display: flex; gap: 10px;">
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

    <mdui-card style="width: 100%; padding: 16px;">
      <div style="display: flex; flex-direction: column; gap: 10px;">
        <div><strong>HSL：</strong>{{ hslText }}</div>
        <div>
          <strong>WCAG 对比度：</strong>
          <span>白底 {{ whiteContrast }}:1（{{ whiteContrast >= 4.5 ? 'AA 通过' : 'AA 未达标' }}）</span>
          <span> | </span>
          <span>黑底 {{ blackContrast }}:1（{{ blackContrast >= 4.5 ? 'AA 通过' : 'AA 未达标' }}）</span>
        </div>
      </div>
    </mdui-card>

    <mdui-card style="width: 100%; padding: 16px;">
      <div style="display: flex; flex-direction: column; gap: 12px;">
        <div>
          <strong style="display: block; margin-bottom: 6px;">互补色</strong>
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
          <strong style="display: block; margin-bottom: 6px;">类似色</strong>
          <div style="display: flex; gap: 8px; flex-wrap: wrap;">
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
          <strong style="display: block; margin-bottom: 6px;">三等分色</strong>
          <div style="display: flex; gap: 8px; flex-wrap: wrap;">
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
import { computed, onBeforeUnmount, reactive, ref } from 'vue'
import { contrastRatio, generatePalettes, hexToRgb, rgbToHex, rgbToHsl } from '@/core/color'
import { randomColor } from '@/core/random'
import { copyContent } from '@/utils/browser'

const hex = ref<string>(randomColor())
const initialRgb = hexToRgb(hex.value) ?? { r: 0, g: 0, b: 0 }
const rgb = reactive({ r: initialRgb.r, g: initialRgb.g, b: initialRgb.b })

const prevBg = document.body.style.backgroundColor
document.body.style.backgroundColor = hex.value
onBeforeUnmount(() => {
  document.body.style.backgroundColor = prevBg
})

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

const hsl = computed(() => rgbToHsl(rgb.r, rgb.g, rgb.b))
const hslText = computed(() => `hsl(${hsl.value.h}, ${hsl.value.s}%, ${hsl.value.l}%)`)
const whiteContrast = computed(() => contrastRatio(rgb, { r: 255, g: 255, b: 255 }))
const blackContrast = computed(() => contrastRatio(rgb, { r: 0, g: 0, b: 0 }))
const palettes = computed(() => generatePalettes(rgb.r, rgb.g, rgb.b))
</script>

<style scoped>
.swatch {
  border: 1px solid rgba(0, 0, 0, 0.2);
  border-radius: 6px;
  padding: 8px 14px;
  cursor: pointer;
  color: #fff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.7);
  font-family: monospace;
}
</style>
