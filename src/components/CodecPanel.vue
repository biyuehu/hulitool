<template>
  <div style="display: flex; flex-direction: column; gap: 12px;">
    <mdui-text-field
      :label="beforeLabel"
      :rows="rows"
      :value="before"
      @input="before = ($event.target as HTMLInputElement).value"
    ></mdui-text-field>
    <div style="display: flex; align-items: center; flex-wrap: wrap; gap: 10px;">
      <mdui-button variant="filled" @click="runEncode">{{ encodeText }}</mdui-button>
      <mdui-tooltip v-if="decodeTooltip" :content="decodeTooltip">
        <mdui-button variant="elevated" @click="runDecode">{{ decodeText }}</mdui-button>
      </mdui-tooltip>
      <mdui-button v-else variant="elevated" @click="runDecode">{{ decodeText }}</mdui-button>
      <slot name="controls" />
    </div>
    <slot name="extra" />
    <mdui-text-field
      :label="afterLabel"
      :rows="rows"
      :value="after"
      @input="after = ($event.target as HTMLInputElement).value"
    ></mdui-text-field>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { reportError } from '@/utils/errorHandler'

const props = defineProps<{
  beforeLabel: string
  afterLabel: string
  encodeText: string
  decodeText: string
  rows: number
  initialBefore: string
  encode: (val: string) => string
  decode: (val: string) => string
  decodeTooltip?: string
}>()

const before = ref(props.initialBefore)
const after = ref('')

const runEncode = (): void => {
  try {
    after.value = props.encode(before.value)
  } catch (err) {
    reportError('CodecPanel:encode', err)
  }
}

const runDecode = (): void => {
  try {
    before.value = props.decode(after.value)
  } catch (err) {
    reportError('CodecPanel:decode', err)
  }
}
</script>
