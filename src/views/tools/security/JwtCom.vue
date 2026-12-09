<template>
  <div style="display: flex; flex-direction: column; gap: 12px;">
    <div>
      <mdui-chip icon="info_outline">纯本地 Base64URL 解码，默认不验证签名真伪</mdui-chip>
    </div>

    <div>
      <div style="font-weight: 600; margin-bottom: 6px;">JWT Token</div>
      <CodemirrorCom v-model="token" lang="text" style="height: 150px;" />
    </div>

    <mdui-card v-if="!parsed.ok" style="width: 100%; padding: 16px;">
      <span style="color: red;">{{ parsed.error }}</span>
    </mdui-card>

    <template v-else>
      <mdui-card style="width: 100%; padding: 16px;">
        <h4 style="margin: 0 0 8px;">时间状态</h4>
        <div style="display: flex; flex-direction: column; gap: 6px;">
          <div>
            <strong>有效状态：</strong>
            <span v-if="parsed.timing.status === 'valid'" style="color: green;">
              有效（剩余 {{ parsed.timing.diffSeconds }} 秒）
            </span>
            <span v-else-if="parsed.timing.status === 'expired'" style="color: red;">
              已过期（超时 {{ Math.abs(parsed.timing.diffSeconds ?? 0) }} 秒）
            </span>
            <span v-else-if="parsed.timing.status === 'not_yet_valid'" style="color: orange;">
              尚未生效（还差 {{ parsed.timing.diffSeconds }} 秒）
            </span>
            <span v-else>未包含 exp 过期时间</span>
          </div>
          <div v-if="parsed.timing.iat"><strong>签发时间 (iat)：</strong>{{ parsed.timing.iat }}</div>
          <div v-if="parsed.timing.nbf"><strong>生效时间 (nbf)：</strong>{{ parsed.timing.nbf }}</div>
          <div v-if="parsed.timing.exp"><strong>过期时间 (exp)：</strong>{{ parsed.timing.exp }}</div>
        </div>
      </mdui-card>

      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 12px;">
        <mdui-card style="padding: 16px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
            <strong>Header</strong>
            <mdui-button variant="text" icon="content_copy" @click="copyContent(parsed.headerPretty)">复制</mdui-button>
          </div>
          <pre style="margin: 0; white-space: pre-wrap; word-break: break-all;">{{ parsed.headerPretty }}</pre>
        </mdui-card>
        <mdui-card style="padding: 16px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
            <strong>Payload</strong>
            <mdui-button variant="text" icon="content_copy" @click="copyContent(parsed.payloadPretty)"
              >复制</mdui-button
            >
          </div>
          <pre style="margin: 0; white-space: pre-wrap; word-break: break-all;">{{ parsed.payloadPretty }}</pre>
        </mdui-card>
      </div>

      <mdui-card style="width: 100%; padding: 16px;">
        <h4 style="margin: 0 0 8px;">HS256 本地验签（可选）</h4>
        <div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center;">
          <mdui-text-field
            style="flex: 1; min-width: 220px;"
            label="Secret 密钥"
            :value="secret"
            @input="secret = ($event.target as HTMLInputElement).value"
          ></mdui-text-field>
          <span v-if="secret.length > 0" :style="{ color: hs256Valid ? 'green' : 'red', fontWeight: 600 }">
            {{ hs256Valid ? 'HS256 签名匹配' : 'HS256 签名不匹配' }}
          </span>
        </div>
      </mdui-card>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import CodemirrorCom from '@/components/CodemirrorCom.vue'
import { parseJwt, verifyJwtHs256 } from '@/core/jwt'
import { copyContent } from '@/utils/browser'

const token = ref(
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkZveFRvb2wiLCJpYXQiOjE3MDAwMDAwMDB9.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c',
)
const secret = ref('')
const nowSeconds = ref(Math.floor(Date.now() / 1000))
let timerId = 0

onMounted(() => {
  timerId = window.setInterval(() => {
    nowSeconds.value = Math.floor(Date.now() / 1000)
  }, 1000)
})

onBeforeUnmount(() => clearInterval(timerId))

const parsed = computed(() => parseJwt(token.value, nowSeconds.value))
const hs256Valid = computed(() => verifyJwtHs256(token.value, secret.value))
</script>
