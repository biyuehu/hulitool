<template>
  <div class="tool-stack">
    <mdui-card class="panel-card">
      <div class="toolbar-row">
        <div class="select-group">
          <mdui-select
            label="源格式"
            :value="fromFormat"
            @change="fromFormat = ($event.target as HTMLInputElement).value as StructuredFormat"
            class="format-select"
          >
            <mdui-menu-item value="json">JSON</mdui-menu-item>
            <mdui-menu-item value="yaml">YAML</mdui-menu-item>
            <mdui-menu-item value="toml">TOML</mdui-menu-item>
          </mdui-select>

          <mdui-button
            variant="outlined"
            icon="swap_horiz"
            aria-label="交换源格式与目标格式"
            @click="swapFormats"
          >
            互换
          </mdui-button>

          <mdui-select
            label="目标格式"
            :value="toFormat"
            @change="toFormat = ($event.target as HTMLInputElement).value as StructuredFormat"
            class="format-select"
          >
            <mdui-menu-item value="yaml">YAML</mdui-menu-item>
            <mdui-menu-item value="toml">TOML</mdui-menu-item>
            <mdui-menu-item value="json">JSON</mdui-menu-item>
          </mdui-select>
        </div>

        <div class="action-group">
          <mdui-button variant="outlined" icon="data_object" @click="loadSample">示例</mdui-button>
          <mdui-button variant="text" icon="delete_sweep" @click="clearSource">清空</mdui-button>
        </div>
      </div>

      <div v-if="fromFormat === toFormat" class="same-format-hint">
        当前源格式与目标格式相同（{{ fromFormat.toUpperCase() }}），将执行规范化格式化。
      </div>
    </mdui-card>

    <div class="io-grid">
      <mdui-card class="panel-card">
        <div class="io-header">
          <span class="io-title">输入 ({{ fromFormat.toUpperCase() }})</span>
          <span class="io-meta">实时转换</span>
        </div>
        <CodemirrorCom v-model="sourceText" :lang="fromFormat === 'json' ? 'json' : 'text'" />
      </mdui-card>

      <mdui-card class="panel-card">
        <div class="io-header">
          <span class="io-title">输出 ({{ toFormat.toUpperCase() }})</span>
          <mdui-button
            v-if="converted.ok && converted.output"
            size="small"
            variant="text"
            icon="content_copy"
            @click="copyContent(converted.output)"
          >
            复制
          </mdui-button>
        </div>
        <CodemirrorCom :model-value="converted.ok ? converted.output : ''" :lang="toFormat === 'json' ? 'json' : 'text'" />
      </mdui-card>
    </div>

    <div v-if="!converted.ok" class="error-banner">转换失败：{{ converted.error }}</div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import CodemirrorCom from '@/components/CodemirrorCom.vue'
import { convertStructured, type StructuredFormat } from '@/core/structured'
import { copyContent } from '@/utils/browser'

const SAMPLE_JSON =
  '{\n  "name": "foxtool",\n  "version": "2.0.0",\n  "tools": [\n    { "id": "regex", "group": "code" },\n    { "id": "jwt", "group": "security" }\n  ]\n}'

const fromFormat = ref<StructuredFormat>('json')
const toFormat = ref<StructuredFormat>('yaml')
const sourceText = ref(SAMPLE_JSON)

const converted = computed<{ ok: true; output: string } | { ok: false; error: string }>(() =>
  convertStructured(sourceText.value, fromFormat.value, toFormat.value),
)

const swapFormats = (): void => {
  const prevFrom = fromFormat.value
  fromFormat.value = toFormat.value
  toFormat.value = prevFrom
  if (converted.value.ok && converted.value.output) {
    sourceText.value = converted.value.output
  }
}

const loadSample = (): void => {
  sourceText.value = SAMPLE_JSON
  fromFormat.value = 'json'
}

const clearSource = (): void => {
  sourceText.value = ''
}
</script>

<style scoped>
.tool-stack {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.panel-card {
  width: 100%;
  padding: 16px;
}

.toolbar-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.select-group,
.action-group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.format-select {
  flex: 1 1 140px;
  min-width: 120px;
}

.io-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 12px;
}

.io-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.io-title {
  font-weight: 600;
}

.io-meta {
  font-size: 0.8rem;
  opacity: 0.72;
}

.same-format-hint {
  margin-top: 10px;
  font-size: 0.84rem;
  color: var(--mdui-color-primary, #0061a4);
}

.error-banner {
  color: var(--mdui-color-error, #ba1a1a);
  font-size: 0.9rem;
}

@media (max-width: 640px) {
  .select-group,
  .action-group {
    width: 100%;
  }

  .action-group > mdui-button {
    flex: 1 1 auto;
  }
}
</style>
