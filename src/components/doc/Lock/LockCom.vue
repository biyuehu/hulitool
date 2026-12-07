<template>
  <div style="display: flex; flex-direction: column; gap: 12px;">
    <mdui-text-field
      label="明文"
      rows="8"
      :value="msg_before"
      @input="msg_before = ($event.target as HTMLInputElement).value"
    ></mdui-text-field>
    <div style="display: flex; align-items: center; flex-wrap: wrap; gap: 10px;">
      <mdui-button variant="filled" @click="msg_after = encryptText(msg_before, type, key)">加密</mdui-button>
      <mdui-button variant="elevated" @click="msg_before = decryptText(msg_after, type, key)">解密</mdui-button>
      <mdui-select
        :value="type"
        @change="type = ($event.target as HTMLInputElement).value as LockLockType"
        style="width: 140px;"
      >
        <mdui-menu-item value="AES">AES</mdui-menu-item>
        <mdui-menu-item value="DES">DES</mdui-menu-item>
        <mdui-menu-item value="Rabbit">Rabbit</mdui-menu-item>
        <mdui-menu-item value="RC4">RC4</mdui-menu-item>
        <mdui-menu-item value="RC4Drop">RC4Drop</mdui-menu-item>
        <mdui-menu-item value="TripleDES">TripleDES</mdui-menu-item>
      </mdui-select>
    </div>
    <mdui-text-field
      label="密钥"
      :value="key"
      @input="key = ($event.target as HTMLInputElement).value"
    ></mdui-text-field>
    <mdui-text-field
      label="密文"
      rows="8"
      :value="msg_after"
      @input="msg_after = ($event.target as HTMLInputElement).value"
    ></mdui-text-field>
  </div>
</template>

<script setup lang="ts">
import CryptoJS from 'crypto-js'
import { ref } from 'vue'
import { tips } from '@/function'

type LockLockType = 'AES' | 'DES' | 'Rabbit' | 'RC4' | 'RC4Drop' | 'TripleDES'

const encryptText = (code: string, lockType: LockLockType, lockKey = ''): string =>
  CryptoJS[lockType].encrypt(code, lockKey).toString()
const decryptText = (code: string, lockType: LockLockType, lockKey = ''): string => {
  const out = CryptoJS[lockType].decrypt(code, lockKey).toString(CryptoJS.enc.Utf8)
  if (out.length < 1) tips('解密失败：密钥错误！')
  return out
}

const msg_before = ref('曾经沧海难为水，除却巫山不是云'),
  msg_after = ref(''),
  type = ref<LockLockType>('AES'),
  key = ref<string>('')
</script>
