<template>
  <div style="display: flex; flex-direction: column; gap: 12px;">
    <mdui-text-field
      label="二维码内容"
      rows="5"
      :value="content"
      @input="content = ($event.target as HTMLInputElement).value"
    ></mdui-text-field>
    <mdui-text-field
      label="图片大小"
      type="number"
      :value="String(size)"
      @input="size = Number(($event.target as HTMLInputElement).value)"
    ></mdui-text-field>
    <mdui-text-field
      label="图片外边距"
      type="number"
      :value="String(margin)"
      @input="margin = Number(($event.target as HTMLInputElement).value)"
    ></mdui-text-field>
    <div>
      <div style="margin-bottom: 4px;">二维码容错级别</div>
      <mdui-radio-group
        :value="level"
        @change="level = ($event.target as HTMLInputElement).value as 'H' | 'Q' | 'M' | 'L'"
      >
        <mdui-radio value="H">高</mdui-radio>
        <mdui-radio value="Q">较高</mdui-radio>
        <mdui-radio value="M">中</mdui-radio>
        <mdui-radio value="L">低</mdui-radio>
      </mdui-radio-group>
    </div>
    <mdui-text-field
      label="图片背景色"
      :value="background"
      @input="background = ($event.target as HTMLInputElement).value"
    ></mdui-text-field>
    <mdui-text-field
      label="图片前景色"
      :value="foreground"
      @input="foreground = ($event.target as HTMLInputElement).value"
    ></mdui-text-field>
    <div>
      <mdui-tooltip content="下载到本地">
        <mdui-button variant="filled" icon="file_download" class="child" @click="downLoadQRcode">下载</mdui-button>
      </mdui-tooltip>
    </div>
    <qrcode-vue
      :value="content"
      :size="size"
      :margin="margin"
      :level="level"
      :background="background"
      :foreground="foreground"
    />
  </div>
</template>

<script setup lang="ts">
import QrcodeVue from 'qrcode.vue'
import { ref } from 'vue'
import { generateRandomString } from '@/core/random'

const content = ref<string>('我们会在没有黑暗的地方相见。\nWe shall meet in the place where there is no darkness.'),
  size = ref<number>(200),
  margin = ref<number>(0),
  level = ref<'L' | 'M' | 'Q' | 'H'>('H'),
  background = ref<string>('#ffffff'),
  foreground = ref<string>('#000000')

const downLoadQRcode = (): void => {
  const canvas = <HTMLCanvasElement>document.querySelector('canvas')
  const url = canvas.toDataURL('image/png')
  const aDom = document.createElement('a')
  aDom.download = `qrcode_${generateRandomString(5)}`
  aDom.href = url
  document.body.appendChild(aDom)
  aDom.click()
  aDom.remove()
}
</script>
