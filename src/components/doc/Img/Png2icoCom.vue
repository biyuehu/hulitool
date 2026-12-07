<template>
  <label
    mdui-tooltip="{content: '支持拖拽图片'}"
    class="child mdui-btn mdui-btn-dense mdui-color-theme-accent mdui-btn-raised mdui-ripple"
    ><i class="mdui-icon material-icons">file_upload</i>上传图片<input
      accept="image/*"
      type="file"
      style="display: none;"
      @change="onFileChange"
    ></label
  >
  <button
    type="button"
    @click="download"
    mdui-tooltip="{content: '将ICON下载到本地'}"
    class="child mdui-btn mdui-btn-dense mdui-color-theme-accent mdui-btn-raised mdui-ripple"
  >
    <i class="mdui-icon material-icons">file_download</i>下载图片
  </button>
  <div v-if="imageData">
    <img :src="imageData">
  </div>
</template>

<script setup lang="ts">
import png2icons from 'png2icons'
import { ref } from 'vue'
import { downloadImg, generateRandomString, tips } from '@/function'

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
  const data = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!data) return ''
  const ico = png2icons.createICO(Buffer.from(await data.arrayBuffer()), png2icons.BICUBIC, 0, false)
  return ico ? `data:image/x-icon;base64,${ico.toString('base64')}` : ''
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
    tips('没上传下你妈', 'orange')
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
