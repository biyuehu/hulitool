<template>
  <div>
    <div class="mdui-textfield mdui-textfield-not-empty">
      <label class="mdui-textfield-label">明文</label>
      <textarea v-model="msg_before" rows="10" class="mdui-textfield-input"></textarea>
    </div>

    <button
      type="button"
      @click="msg_after = encryptText(msg_before, type, key)"
      class="child mdui-btn mdui-btn-dense mdui-color-theme-accent mdui-btn-raised mdui-ripple"
    >
      加密
    </button>
    <button
      type="button"
      @click="msg_before = decryptText(msg_after, type, key)"
      class="child mdui-btn mdui-btn-dense mdui-btn-raised mdui-ripple"
    >
      解密
    </button>
    <select class="mdui-select" mdui-select="MD5" v-model="type" id="demo">
      <option value="AES" selected>AES</option>
      <option value="DES">DES</option>
      <option value="Rabbit">Rabbit</option>
      <option value="RC4">RC4</option>
      <option value="RC4Drop">RC4Drop</option>
      <option value="TripleDES">TripleDES</option>
    </select>
    <input class="mdui-textfield-input" v-model="key" type="text" placeholder="密钥">

    <div class="mdui-textfield mdui-textfield-not-empty">
      <label class="mdui-textfield-label">密文</label>
      <textarea v-model="msg_after" rows="10" class="mdui-textfield-input"></textarea>
    </div>
  </div>
</template>

<script setup lang="ts">
import CryptoJS from 'crypto-js'
import { ref } from 'vue'
import { tips } from '@/function'

type LockLockType = 'AES' | 'DES' | 'Rabbit' | 'RC4' | 'RC4Drop' | 'TripleDES'

const encryptText = (code: string, lockType: LockLockType, lockKey = ''): string =>
  (CryptoJS)[lockType].encrypt(code, lockKey).toString()
const decryptText = (code: string, lockType: LockLockType, lockKey = ''): string => {
  const out = (CryptoJS)[lockType].decrypt(code, lockKey).toString(CryptoJS.enc.Utf8)
  if (out.length < 1) tips('解密失败:密钥错误!')
  return out
}

const msg_before = ref('曾经沧海难为水，除却巫山不是云'),
  msg_after = ref(''),
  type = ref<LockLockType>('AES'),
  key = ref<string>('')
</script>
