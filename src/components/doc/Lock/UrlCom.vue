<template>
  <div style="display: flex; flex-direction: column; gap: 12px;">
    <mdui-text-field
      label="编码前"
      rows="8"
      :value="msg_before"
      @input="msg_before = ($event.target as HTMLInputElement).value"
    ></mdui-text-field>
    <div>
      <mdui-button variant="filled" class="child" @click="msg_after = encodeUrl(msg_before)">编码</mdui-button>
      <mdui-button variant="elevated" class="child" @click="msg_before = decodeUrl(msg_after)">解码</mdui-button>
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
import { ref } from 'vue'

const encodeUrl = (code: string): string => encodeURIComponent(code)
const decodeUrl = (code: string): string => decodeURIComponent(code)

const msg_before = ref('https://tool.hotaru.icu/#/doc/lock_html?mdui-dialog'),
  msg_after = ref('')
</script>
