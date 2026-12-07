<template>
  <div style="display: flex; flex-direction: column; gap: 12px;">
    <mdui-text-field
      label="编码前"
      rows="8"
      :value="msg_before"
      @input="msg_before = ($event.target as HTMLInputElement).value"
    ></mdui-text-field>
    <div>
      <mdui-button variant="filled" class="child" @click="msg_after = encodeBase64(msg_before)">编码</mdui-button>
      <mdui-button variant="elevated" class="child" @click="msg_before = decodeBase64(msg_after)">解码</mdui-button>
    </div>
    <mdui-text-field
      label="编码后"
      rows="8"
      :value="msg_after"
      @input="msg_after = ($event.target as HTMLInputElement).value"
    ></mdui-text-field>
  </div>
</template>

<script setup lang="ts">
import { Base64 } from 'js-base64'
import { ref } from 'vue'

const encodeBase64 = (code: string): string => Base64.encode(code)
const decodeBase64 = (code: string): string => Base64.decode(code)

const msg_before = ref(`"Going to march! To Tiananmen Square!"\n"WHY?"\n"Why? It's my duty!"`),
  msg_after = ref('')
</script>
