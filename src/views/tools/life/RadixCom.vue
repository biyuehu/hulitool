<template>
  <div class="tool-stack">
    <mdui-card class="panel-card">
      <h4 class="card-heading">进制转换器（2–62 进制 · BigInt）</h4>

      <div class="input-row">
        <mdui-select label="输入进制" :value="String(fromBase)" @change="onFromBaseChange">
          <mdui-menu-item value="2">2 进制 (BIN)</mdui-menu-item>
          <mdui-menu-item value="8">8 进制 (OCT)</mdui-menu-item>
          <mdui-menu-item value="10">10 进制 (DEC)</mdui-menu-item>
          <mdui-menu-item value="16">16 进制 (HEX)</mdui-menu-item>
          <mdui-menu-item value="36">36 进制 (0-9/A-Z)</mdui-menu-item>
          <mdui-menu-item value="62">62 进制 (0-9/A-Z/a-z)</mdui-menu-item>
        </mdui-select>

        <mdui-text-field
          label="自定义目标进制 (2-62)"
          type="number"
          :value="String(customBase)"
          @input="onCustomBaseInput"
        ></mdui-text-field>
      </div>

      <mdui-text-field
        label="输入数值（支持正负号、下划线/空格分隔及 0b/0o/0x 前缀）"
        :value="rawInput"
        @input="rawInput = ($event.target as HTMLInputElement).value"
      ></mdui-text-field>

      <div class="option-row">
        <mdui-checkbox :checked="grouped" @change="grouped = ($event.target as HTMLInputElement).checked">
          按位分组显示
        </mdui-checkbox>
        <mdui-checkbox :checked="uppercaseHex" @change="uppercaseHex = ($event.target as HTMLInputElement).checked">
          字母大写
        </mdui-checkbox>
      </div>
    </mdui-card>

    <mdui-card v-if="!conversion.ok" class="panel-card error-card">
      <span class="error-text">{{ conversion.error }}</span>
    </mdui-card>

    <mdui-card v-else class="panel-card">
      <div class="meta-bar">
        <span>绝对值位宽：约 {{ conversion.value.bitLength }} bit</span>
        <span v-if="conversion.value.sign === '-'">符号：负数</span>
      </div>

      <div class="result-grid">
        <div class="result-item">
          <div class="result-head">
            <span>二进制 (BIN)</span>
            <mdui-button size="small" variant="text" icon="content_copy" @click="copyContent(conversion.value.binary)"
              >复制</mdui-button
            >
          </div>
          <code class="result-val">{{ conversion.value.binary }}</code>
        </div>

        <div class="result-item">
          <div class="result-head">
            <span>八进制 (OCT)</span>
            <mdui-button size="small" variant="text" icon="content_copy" @click="copyContent(conversion.value.octal)"
              >复制</mdui-button
            >
          </div>
          <code class="result-val">{{ conversion.value.octal }}</code>
        </div>

        <div class="result-item">
          <div class="result-head">
            <span>十进制 (DEC)</span>
            <mdui-button size="small" variant="text" icon="content_copy" @click="copyContent(conversion.value.decimal)"
              >复制</mdui-button
            >
          </div>
          <code class="result-val">{{ conversion.value.decimal }}</code>
        </div>

        <div class="result-item">
          <div class="result-head">
            <span>十六进制 (HEX)</span>
            <mdui-button size="small" variant="text" icon="content_copy" @click="copyContent(conversion.value.hex)"
              >复制</mdui-button
            >
          </div>
          <code class="result-val">{{ conversion.value.hex }}</code>
        </div>

        <div class="result-item wide-item">
          <div class="result-head">
            <span>{{ conversion.value.customBase }} 进制</span>
            <mdui-button
              size="small"
              variant="text"
              icon="content_copy"
              @click="copyContent(conversion.value.customValue)"
              >复制</mdui-button
            >
          </div>
          <code class="result-val">{{ conversion.value.customValue }}</code>
        </div>
      </div>
    </mdui-card>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { convertRadix } from '@/core/radix'
import { copyContent } from '@/utils/browser'

const rawInput = ref('255')
const fromBase = ref<number>(10)
const customBase = ref<number>(36)
const grouped = ref<boolean>(true)
const uppercaseHex = ref<boolean>(true)

const conversion = computed(() =>
  convertRadix(rawInput.value, fromBase.value, customBase.value, {
    grouped: grouped.value,
    uppercaseHex: uppercaseHex.value,
  }),
)

const onFromBaseChange = (e: Event): void => {
  const next = Number((e.target as HTMLSelectElement).value)
  if (!Number.isNaN(next)) fromBase.value = next
}

const onCustomBaseInput = (e: Event): void => {
  const next = Number((e.target as HTMLInputElement).value)
  if (!Number.isNaN(next)) customBase.value = next
}
</script>

<style scoped>
.tool-stack {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.panel-card {
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.card-heading {
  margin: 0;
  font-size: 1rem;
}

.input-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
}

.option-row {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.meta-bar {
  display: flex;
  gap: 16px;
  font-size: 0.85rem;
  color: rgb(var(--mdui-color-on-surface-variant));
}

.result-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 12px;
}

.wide-item {
  grid-column: 1 / -1;
}

.result-item {
  padding: 12px;
  border-radius: 10px;
  background: rgba(var(--mdui-color-surface-container-low), 0.72);
  border: 1px solid rgba(var(--mdui-color-outline-variant), 0.45);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.result-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.85rem;
  font-weight: 600;
}

.result-val {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 0.95rem;
  word-break: break-all;
}

.error-card {
  border-color: rgb(var(--mdui-color-error));
}

.error-text {
  color: rgb(var(--mdui-color-error));
  font-size: 0.9rem;
}
</style>
