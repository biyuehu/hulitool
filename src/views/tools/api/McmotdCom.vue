<template>
  <div class="tool-stack">
    <mdui-card class="panel-card">
      <div class="card-header">
        <strong>服务器状态查询</strong>
        <mdui-chip v-if="data" :class="data.online ? 'status-chip online' : 'status-chip offline'">
          {{ data.online ? '在线' : '离线' }}
        </mdui-chip>
      </div>

      <div class="form-grid">
        <mdui-radio-group :value="type" @change="type = ($event.target as HTMLInputElement).value as 'be' | 'je'">
          <mdui-radio value="be">BE 基岩版</mdui-radio>
          <mdui-radio value="je">JE 爪哇版</mdui-radio>
        </mdui-radio-group>

        <div class="endpoint-row">
          <mdui-text-field
            label="域名 / IP"
            icon="dns"
            :value="ip"
            maxlength="64"
            class="host-field"
            @input="ip = ($event.target as HTMLInputElement).value"
            @keyup.enter="submitQuery"
          ></mdui-text-field>
          <mdui-text-field
            label="端口（可选）"
            icon="numbers"
            :value="port"
            maxlength="6"
            class="port-field"
            @input="port = ($event.target as HTMLInputElement).value"
            @keyup.enter="submitQuery"
          ></mdui-text-field>
        </div>

        <div class="action-row">
          <mdui-button variant="filled" icon="search" :loading="loading" @click="submitQuery">查询状态</mdui-button>
          <mdui-button v-if="data" variant="text" icon="content_copy" @click="copySummary">复制摘要</mdui-button>
        </div>
      </div>
    </mdui-card>

    <mdui-card v-if="data" variant="outlined" class="panel-card result-card">
      <div class="result-top">
        <div>
          <div class="result-title">{{ ip.trim() }} : {{ resolvedPort }}</div>
          <div class="result-sub">{{ type === 'be' ? 'Minecraft Bedrock Edition' : 'Minecraft Java Edition' }}</div>
        </div>
        <div class="players-badge">
          <strong>{{ data.players_online }}</strong>
          <span>/ {{ data.players_max }}</span>
        </div>
      </div>

      <div class="meta-grid">
        <div class="meta-item">
          <span class="meta-label">游戏版本</span>
          <span class="meta-value">{{ data.version || '未知' }}</span>
        </div>
        <div class="meta-item">
          <span class="meta-label">在线状态</span>
          <span class="meta-value" :style="{ color: data.online ? '#2e7d32' : '#c62828' }">
            {{ data.online ? '在线' : '离线' }}
          </span>
        </div>
      </div>

      <div class="motd-box">
        <div class="meta-label">MOTD 提示信息</div>
        <pre class="motd-text">{{ data.motd }}</pre>
      </div>
    </mdui-card>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { getMcmotd, type MotdData } from '@/api'
import { useAsyncTask } from '@/composables/useAsyncTask'
import { copyContent, TIP_MISSING_PARAM, tipError, tips } from '@/utils/browser'

const { loading, run } = useAsyncTask()
const type = ref<'be' | 'je'>('be')
const ip = ref('')
const port = ref('')
const data = ref<MotdData | null>(null)

const resolvedPort = computed(() => {
  const trimmed = port.value.trim()
  return trimmed ? trimmed : type.value === 'be' ? '19132' : '25565'
})

const submitQuery = async (): Promise<void> => {
  const trimmedHost = ip.value.trim()
  if (!trimmedHost) {
    tipError(TIP_MISSING_PARAM)
    return
  }
  const res = await run(() =>
    getMcmotd({
      host: trimmedHost,
      port: resolvedPort.value,
      type: type.value,
    }),
  )
  if (!res) return
  if (res.online) {
    data.value = res
    tips('服务器在线')
  } else {
    data.value = null
    tipError('服务器离线！')
  }
}

const copySummary = (): void => {
  if (!data.value) return
  copyContent(
    `${ip.value.trim()}:${resolvedPort.value} | ${data.value.version} | ${data.value.players_online}/${data.value.players_max} | ${data.value.motd}`,
  )
}
</script>

<style scoped>
.tool-stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.panel-card {
  width: 100%;
  padding: 18px;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.form-grid {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.endpoint-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.host-field {
  flex: 1 1 240px;
}

.port-field {
  flex: 0 1 150px;
  min-width: 120px;
}

.action-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.status-chip.online {
  color: #1b5e20;
}

.status-chip.offline {
  color: #b71c1c;
}

.result-top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(var(--mdui-color-outline-variant), 0.45);
}

.result-title {
  font-family: monospace;
  font-size: 1.05rem;
  font-weight: 700;
}

.result-sub {
  font-size: 0.84rem;
  opacity: 0.72;
  margin-top: 2px;
}

.players-badge {
  font-family: monospace;
  font-size: 1.15rem;
}

.meta-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 12px;
  margin-top: 12px;
}

.meta-item {
  padding: 10px 12px;
  border-radius: 10px;
  background: rgba(var(--mdui-color-surface-variant), 0.36);
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.meta-label {
  font-size: 0.78rem;
  opacity: 0.72;
}

.meta-value {
  font-weight: 600;
  word-break: break-all;
}

.motd-box {
  margin-top: 12px;
  padding: 12px;
  border-radius: 10px;
  background: rgba(var(--mdui-color-surface-variant), 0.36);
}

.motd-text {
  margin: 6px 0 0;
  white-space: pre-wrap;
  word-break: break-word;
  font-family: monospace;
  font-size: 0.9rem;
  line-height: 1.5;
}
</style>
