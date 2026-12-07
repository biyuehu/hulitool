<template>
  <div>
    <div class="mdui-textfield mdui-textfield-not-empty">
      <label class="mdui-textfield-label">编码前</label>
      <textarea v-model="msg_before" rows="10" class="mdui-textfield-input"></textarea>
    </div>

    <button
      type="button"
      @click="msg_after = encodeBase64(msg_before)"
      class="child mdui-btn mdui-btn-dense mdui-color-theme-accent mdui-btn-raised mdui-ripple"
    >
      编码
    </button>
    <button
      type="button"
      @click="msg_before = decodeBase64(msg_after)"
      class="child mdui-btn mdui-btn-dense mdui-btn-raised mdui-ripple"
    >
      解码
    </button>

    <div class="mdui-textfield mdui-textfield-not-empty">
      <label class="mdui-textfield-label">编码后</label>
      <textarea v-model="msg_after" rows="10" class="mdui-textfield-input"></textarea>
    </div>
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
