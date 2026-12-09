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
        <mdui-menu-item v-for="t in HASH_TYPES" :key="t" :value="t">{{ t }}</mdui-menu-item>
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
import { ref } from 'vue'
import { HASH_TYPES, type HashType, hashText } from '@/core/crypto'

const msg = ref(
    '當一個社會只容得下一個聲音 不管你為人如何，只要理念不合你就是壞人的世界 慶幸能夠活在一個有言論自由的世界 用肉去上了一堂課 很痛但很有意義 - 致自由​',
  ),
  msg_after = ref(''),
  type = ref<HashType>('MD5'),
  hmac = ref<boolean>(false),
  key = ref<string>('')
</script>
