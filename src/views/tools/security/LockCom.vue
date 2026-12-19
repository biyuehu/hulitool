<template>
  <CodecPanel
    before-label="明文"
    after-label="密文"
    encode-text="加密"
    decode-text="解密"
    :rows="8"
    initial-before="曾经沧海难为水，除却巫山不是云。"
    :encode="(val) => encryptText(val, type, key)"
    :decode="handleDecrypt"
  >
    <template #controls>
      <mdui-select
        :value="type"
        @change="type = ($event.target as HTMLInputElement).value as LockType"
        style="width: 140px;"
      >
        <mdui-menu-item v-for="t in LOCK_TYPES" :key="t" :value="t">{{ t }}</mdui-menu-item>
      </mdui-select>
    </template>
    <template #extra>
      <mdui-text-field
        label="密钥"
        :value="key"
        @input="key = ($event.target as HTMLInputElement).value"
      ></mdui-text-field>
    </template>
  </CodecPanel>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import CodecPanel from '@/components/CodecPanel.vue'
import { decryptText, encryptText, LOCK_TYPES, type LockType } from '@/core/crypto'
import { tipError } from '@/utils/browser'

const type = ref<LockType>('AES')
const key = ref('')

const handleDecrypt = (val: string): string => {
  const out = decryptText(val, type.value, key.value)
  if (out.length < 1) tipError('解密失败：密钥错误！')
  return out
}
</script>
