<template>
  <div style="display: flex; flex-direction: column; gap: 12px;">
    <div>
      <mdui-chip icon="info_outline">哈希计算是不可逆的</mdui-chip>
    </div>
    <mdui-text-field
      label="明文"
      rows="5"
      :value="msg"
      @input="msg = ($event.target as HTMLInputElement).value"
    ></mdui-text-field>
    <div style="display: flex; align-items: center; flex-wrap: wrap; gap: 10px;">
      <mdui-button variant="filled" @click="msg_after = hashText(msg, type, hmac ? key : '')">处理</mdui-button>
      <mdui-select
        :value="type"
        @change="type = ($event.target as HTMLInputElement).value as HashType"
        style="width: 140px;"
      >
        <mdui-menu-item value="MD5">MD5</mdui-menu-item>
        <mdui-menu-item value="SHA1">SHA1</mdui-menu-item>
        <mdui-menu-item value="SHA224">SHA224</mdui-menu-item>
        <mdui-menu-item value="SHA256">SHA256</mdui-menu-item>
        <mdui-menu-item value="SHA384">SHA384</mdui-menu-item>
        <mdui-menu-item value="SHA512">SHA512</mdui-menu-item>
        <mdui-menu-item value="SHA3">SHA3</mdui-menu-item>
        <mdui-menu-item value="RIPEMD160">RIPEMD160</mdui-menu-item>
      </mdui-select>
      <mdui-tooltip content="使用密钥">
        <mdui-checkbox :checked="hmac" @change="hmac = ($event.target as HTMLInputElement).checked">Hmac</mdui-checkbox>
      </mdui-tooltip>
    </div>
    <mdui-text-field
      v-if="hmac"
      label="密钥"
      :value="key"
      @input="key = ($event.target as HTMLInputElement).value"
    ></mdui-text-field>
    <mdui-text-field
      label="哈希值"
      rows="5"
      :value="msg_after"
      @input="msg_after = ($event.target as HTMLInputElement).value"
    ></mdui-text-field>
  </div>
</template>

<script setup lang="ts">
import CryptoJS from 'crypto-js'
import { ref } from 'vue'

const hashFnMap = {
  MD5: CryptoJS.MD5,
  SHA1: CryptoJS.SHA1,
  SHA224: CryptoJS.SHA224,
  SHA256: CryptoJS.SHA256,
  SHA384: CryptoJS.SHA384,
  SHA512: CryptoJS.SHA512,
  SHA3: CryptoJS.SHA3,
  RIPEMD160: CryptoJS.RIPEMD160,
} as const

const hmacFnMap = {
  MD5: CryptoJS.HmacMD5,
  SHA1: CryptoJS.HmacSHA1,
  SHA224: CryptoJS.HmacSHA224,
  SHA256: CryptoJS.HmacSHA256,
  SHA384: CryptoJS.HmacSHA384,
  SHA512: CryptoJS.HmacSHA512,
  SHA3: CryptoJS.HmacSHA3,
  RIPEMD160: CryptoJS.HmacRIPEMD160,
} as const

type HashType = keyof typeof hashFnMap

const hashText = (code: string, hashType: HashType, hashKey = ''): string =>
  (hashKey.length > 0 ? hmacFnMap[hashType](code, hashKey) : hashFnMap[hashType](code)).toString()

const msg = ref(
    '當一個社會只容得下一個聲音 不管你為人如何，只要理念不合你就是壞人的世界 慶幸能夠活在一個有言論自由的世界 用肉去上了一堂課 很痛但很有意義 - 致自由​',
  ),
  msg_after = ref(''),
  type = ref<HashType>('MD5'),
  hmac = ref<boolean>(false),
  key = ref<string>('')
</script>
