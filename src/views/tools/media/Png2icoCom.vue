<template>
  <div class="tool-stack">
    <div class="flex-wrap-row">
      <mdui-tooltip content="支持拖拽图片">
        <mdui-button
          variant="filled"
          icon="file_upload"
          class="child"
          @click="($refs.fileInput as HTMLInputElement).click()"
        >
          上传图片
        </mdui-button>
      </mdui-tooltip>
      <input ref="fileInput" accept="image/*" type="file" style="display: none;" @change="onFileChange">
      <mdui-tooltip content="将ICON下载到本地">
        <mdui-button variant="filled" icon="file_download" class="child" @click="download">下载图片</mdui-button>
      </mdui-tooltip>
    </div>
    <div v-if="imageData">
      <img :src="imageData" alt="ICO 转换预览图">
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { generateRandomString } from '@/core/random'
import { downloadImg, tipError } from '@/utils/browser'

const pngToIco = async (file: File): Promise<string> => {
  const img = new Image()
  img.src = URL.createObjectURL(file)
  await img.decode()
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''
  canvas.width = img.width
  canvas.height = img.height
  ctx.drawImage(img, 0, 0)
  return canvas.toDataURL('image/x-icon')
}

const file = ref<File>()
const imageData = ref('')
const onFileChange = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (!target.files?.length) return
  file.value = target.files[0]
  convert()
}

const convert = async () => {
  if (!file.value) return
  imageData.value = await pngToIco(file.value)
}

const download = () => {
  if (!imageData.value) {
    tipError('请先上传图片')
    return
  }
  downloadImg(imageData.value, `icon_${generateRandomString(5)}.ico`)
}
</script>

<style scoped>
img {
  max-width: 90%;
  height: 90%;
  max-height: 250px;
  /* max-height: 400px; */
}
</style>
