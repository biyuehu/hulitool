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
      <mdui-tooltip content="将URI图片下载到本地">
        <mdui-button variant="filled" icon="file_download" class="child" @click="download">下载图片</mdui-button>
      </mdui-tooltip>
    </div>
    <div v-if="imageData">
      <img :src="imageData" alt="Base64 转换图片">
    </div>
    <mdui-text-field
      label="Base64"
      rows="12"
      :value="String(imageData ?? '')"
      @input="imageData = ($event.target as HTMLInputElement).value"
    ></mdui-text-field>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { generateRandomString } from '@/core/random'
import { downloadImg, tipError } from '@/utils/browser'

const imgToBase64 = (imgFile: Blob): Promise<string | ArrayBuffer | null> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(imgFile)
    reader.onload = () => resolve(reader.result)
    reader.onerror = (err) => reject(err)
  })

const imageData = ref()

const onFileChange = (event: Event) => {
  const file = (event.target as HTMLInputElement).files?.[0] as Blob

  imgToBase64(file).then((base64) => {
    imageData.value = base64
  })
}

const download = () => {
  if (!imageData.value) {
    tipError('请先写入URI/Base64数据！')
    return
  }
  downloadImg(imageData.value, `base64_${generateRandomString(5)}.png`)
}
</script>

<style scoped>
img {
  max-width: 90%;
  height: 90%;
  max-height: 250px;
}
</style>
