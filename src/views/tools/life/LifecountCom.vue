<template>
  <div class="life-shell">
    <mdui-card class="panel-card">
      <div class="birth-toolbar">
        <div class="birth-copy">
          <strong>出生日期设置</strong>
          <span class="birth-hint">按 80 岁（400 个小格，每格约 2.4 个月）估算人生时间分布</span>
        </div>

        <div class="birth-controls">
          <mdui-text-field
            class="birth-input"
            type="date"
            label="选择你的出生日期"
            :value="birthDateStr"
            :max="todayStr"
            @input="onBirthInput(($event.target as HTMLInputElement).value)"
          ></mdui-text-field>
          <mdui-button variant="outlined" icon="restart_alt" @click="resetBirthDate">2005-01-01</mdui-button>
        </div>
      </div>
    </mdui-card>

    <div v-if="birthDate && dateHandle" class="stats-grid">
      <mdui-card class="panel-card stat-card">
        <div class="stat-head">
          <strong>已经过去了</strong>
          <span v-if="results" class="stat-badge is-past">已走过 {{ results.length.past }} / 400 格</span>
        </div>
        <div class="time-units">
          <div class="unit-box">
            <span class="unit-num">{{ dateHandle.past.year }}</span>
            <span class="unit-label">年</span>
          </div>
          <div class="unit-box">
            <span class="unit-num">{{ dateHandle.past.month }}</span>
            <span class="unit-label">月</span>
          </div>
          <div class="unit-box">
            <span class="unit-num">{{ dateHandle.past.day }}</span>
            <span class="unit-label">天</span>
          </div>
          <div class="unit-box">
            <span class="unit-num">{{ dateHandle.past.hour }}</span>
            <span class="unit-label">时</span>
          </div>
          <div class="unit-box">
            <span class="unit-num">{{ dateHandle.past.minute }}</span>
            <span class="unit-label">分</span>
          </div>
          <div class="unit-box">
            <span class="unit-num">{{ dateHandle.past.second }}</span>
            <span class="unit-label">秒</span>
          </div>
        </div>
      </mdui-card>

      <mdui-card class="panel-card stat-card">
        <div class="stat-head">
          <strong>剩下的时间</strong>
          <span v-if="results" class="stat-badge is-have">剩余 {{ Math.max(0, 400 - results.length.past) }} 格</span>
        </div>
        <div class="time-units">
          <div class="unit-box">
            <span class="unit-num">{{ dateHandle.have.year }}</span>
            <span class="unit-label">年</span>
          </div>
          <div class="unit-box">
            <span class="unit-num">{{ dateHandle.have.month }}</span>
            <span class="unit-label">月</span>
          </div>
          <div class="unit-box">
            <span class="unit-num">{{ dateHandle.have.day }}</span>
            <span class="unit-label">天</span>
          </div>
          <div class="unit-box">
            <span class="unit-num">{{ dateHandle.have.hour }}</span>
            <span class="unit-label">时</span>
          </div>
          <div class="unit-box">
            <span class="unit-num">{{ dateHandle.have.minute }}</span>
            <span class="unit-label">分</span>
          </div>
          <div class="unit-box">
            <span class="unit-num">{{ dateHandle.have.second }}</span>
            <span class="unit-label">秒</span>
          </div>
        </div>
      </mdui-card>
    </div>

    <div v-if="results" class="matrix-layout">
      <mdui-card class="panel-card matrix-card">
        <div class="matrix-header">
          <strong>人生进度（20 × 20 = 400 格）</strong>
          <span class="matrix-percent">{{ ((results.length.past / 400) * 100).toFixed(1) }}%</span>
        </div>
        <div class="life-matrix" role="img" aria-label="400格人生进度矩阵">
          <div
            v-for="(item, index) in results.blockArr"
            :key="index"
            class="block"
            :class="[
              item.type,
              { retired: index === 323 && index >= results.length.past },
              { flash: index === Math.max(0, results.length.past - 1) },
            ]"
            :title="`第 ${index + 1} 格（约 ${((index + 1) * 0.2).toFixed(1)} 岁）`"
          ></div>
        </div>
      </mdui-card>

      <mdui-card class="panel-card legend-card">
        <strong class="legend-title">时间分配说明（假设寿命 80 岁）</strong>
        <ul class="legend-list">
          <li>
            <span class="legend-swatch past"></span>
            <div><strong>已走过的生命</strong>：截止此刻已经度过的时光</div>
          </li>
          <li>
            <span class="legend-swatch sleep"></span>
            <div><strong>睡眠时间</strong>：余下生命中按每天 8 小时休息估算</div>
          </li>
          <li>
            <span class="legend-swatch work"></span>
            <div><strong>工作时间</strong>：65 岁退休前按每天工作 8 小时估算</div>
          </li>
          <li>
            <span class="legend-swatch retired"></span>
            <div><strong>65 岁退休节点</strong>：第 324 格标记退休时间点</div>
          </li>
          <li>
            <span class="legend-swatch baby"></span>
            <div><strong>陪伴孩子</strong>：假设 28 岁育儿至 18 岁上大学，每天陪伴 5 小时</div>
          </li>
          <li>
            <span class="legend-swatch parents"></span>
            <div><strong>陪伴父母</strong>：每月探望一天直至父母 80 岁的累计时间</div>
          </li>
          <li>
            <span class="legend-swatch surplus"></span>
            <div><strong>自由支配余生</strong>：扣除上述固定消耗后完全属于你的日子</div>
          </li>
        </ul>
      </mdui-card>
    </div>

    <mdui-card v-if="results" class="panel-card">
      <div class="share-header">
        <strong>分享小格链接</strong>
        <mdui-button size="small" variant="filled" icon="content_copy" @click="copyContent(share())">
          复制链接
        </mdui-button>
      </div>
      <div class="share-code">{{ share() }}</div>
    </mdui-card>
  </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import { Base64 } from 'js-base64'
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { countLifeBlock, countLifeDate, type LifeBlockStats, type LifeDateStats } from '@/core/lifecount'
import { copyContent, tipError } from '@/utils/browser'

const todayStr = dayjs().format('YYYY-MM-DD')

let timerId: number[] = []
const route = useRoute()
const birthDate = ref<Date | undefined>(new Date(2005, 0, 1))
const birthDateStr = computed(() => (birthDate.value ? dayjs(birthDate.value).format('YYYY-MM-DD') : ''))
const onBirthInput = (val: string): void => {
  birthDate.value = val ? dayjs(val).toDate() : void 0
}
const resetBirthDate = (): void => {
  birthDate.value = new Date(2005, 0, 1)
}
const dateHandle = ref<LifeDateStats | null>(null)
const results = ref<LifeBlockStats>()

const dateHandler = () => {
  if (!birthDate.value) {
    dateHandle.value = null
    results.value = void 0
    return
  }
  const now = new Date()
  dateHandle.value = countLifeDate(birthDate.value, now)
  results.value = countLifeBlock(birthDate.value, now)
}

const share = () => {
  if (!birthDate.value) return ''
  return `${window.location.href.split('?')[0]}?s=${Base64.encode(birthDate.value.getTime().toString())}`
}

const clearAllTimer = () => {
  for (const id of timerId) clearInterval(id)
  timerId = []
}

const setTimer = () => {
  clearAllTimer()
  timerId.push(
    window.setInterval(() => {
      if (!dateHandle.value) return
      dateHandle.value.past.minute += 1
    }, 60 * 1000),
  )
  timerId.push(
    window.setInterval(() => {
      if (!dateHandle.value) return
      dateHandle.value.past.second += 1
    }, 1000),
  )
  timerId.push(
    window.setInterval(() => {
      if (!dateHandle.value) return
      dateHandle.value.have.minute -= 1
    }, 60 * 1000),
  )
  timerId.push(
    window.setInterval(() => {
      if (!dateHandle.value) return
      dateHandle.value.have.second -= 1
    }, 1000),
  )
}

if (typeof route.query.s === 'string') {
  try {
    const parsed = new Date(parseInt(Base64.decode(route.query.s), 10))
    if (Number.isNaN(parsed.getTime())) throw new Error('Invalid date timestamp')
    birthDate.value = parsed
  } catch (err) {
    console.warn('[Lifecount] Invalid share query parameter:', err)
    tipError('分享链接参数无效，已使用默认日期')
  }
}
dateHandler()
if (dateHandle.value) setTimer()

watch(birthDate, () => dateHandler())
watch(dateHandle, () => setTimer())
onBeforeUnmount(() => clearAllTimer())
</script>

<style scoped>
.life-shell {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.panel-card {
  width: 100%;
  padding: 18px;
}

.birth-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.birth-copy {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.birth-hint {
  font-size: 0.84rem;
  color: rgb(var(--mdui-color-on-surface-variant));
}

.birth-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.birth-input {
  min-width: 210px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
  gap: 14px;
}

.stat-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
}

.stat-badge {
  font-size: 11px;
  font-weight: 700;
  padding: 3px 9px;
  border-radius: 999px;
}

.stat-badge.is-past {
  color: #1f5c50;
  background: color-mix(in srgb, #98c3b9 38%, transparent);
}

.stat-badge.is-have {
  color: rgb(var(--mdui-color-primary));
  background: rgba(var(--mdui-color-primary-container), 0.72);
}

.time-units {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.unit-box {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 4px;
  padding: 10px 6px;
  border-radius: 8px;
  background: rgba(var(--mdui-color-surface-container), 0.72);
}

.unit-num {
  font-family: monospace;
  font-size: clamp(1.15rem, 2.4vw, 1.45rem);
  font-weight: 700;
}

.unit-label {
  font-size: 0.8rem;
  opacity: 0.75;
}

.matrix-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
  gap: 14px;
  align-items: start;
}

@media (max-width: 860px) {
  .matrix-layout {
    grid-template-columns: 1fr;
  }
}

.matrix-header,
.share-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
}

.matrix-percent {
  font-family: monospace;
  font-weight: 700;
  font-size: 0.95rem;
  color: rgb(var(--mdui-color-primary));
}

.life-matrix {
  display: grid;
  grid-template-columns: repeat(20, minmax(0, 1fr));
  gap: 4px;
  width: 100%;
  max-width: 440px;
  margin: 0 auto;
}

.block {
  aspect-ratio: 1 / 1;
  width: 100%;
  border-radius: 3px;
}

@keyframes flash {
  0%,
  100% {
    opacity: 0.35;
  }

  50% {
    opacity: 1;
  }
}

.past {
  background-color: #98c3b9;
}

.sleep {
  background-color: #c1e8f9;
}

.work {
  background-color: #ab9f93;
}

.baby {
  background-color: #e3a6ab;
}

.parents {
  background-color: #7ea1b7;
}

.surplus {
  background-color: #d8dce3;
}

.retired {
  background-color: #f8c039;
}

.life-matrix .flash {
  animation: flash ease 1.8s infinite;
  background-color: #4fa38c;
}

.legend-title {
  display: block;
  margin-bottom: 12px;
}

.legend-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
  font-size: 0.86rem;
  line-height: 1.45;
}

.legend-list li {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.legend-swatch {
  width: 14px;
  height: 14px;
  border-radius: 4px;
  flex-shrink: 0;
  margin-top: 3px;
}

.share-code {
  padding: 10px 12px;
  border-radius: 10px;
  font-family: monospace;
  font-size: 0.84rem;
  word-break: break-all;
  background: rgba(var(--mdui-color-surface-container), 0.78);
}
</style>
