<template>
  <div class="tool-stack">
    <mdui-card class="panel-card">
      <div class="card-header">
        <strong>星座 · 生肖 · 天干地支</strong>
        <mdui-button size="small" variant="tonal" @click="targetDate = todayIso()">回到今天</mdui-button>
      </div>

      <div class="date-row">
        <mdui-text-field
          class="date-field"
          label="选择公历日期"
          type="date"
          :value="targetDate"
          @input="targetDate = ($event.target as HTMLInputElement).value"
        ></mdui-text-field>
      </div>

      <div v-if="calendarInfo" class="info-grid">
        <div class="info-tile">
          <span class="tile-label">星座</span>
          <strong class="tile-val">{{ calendarInfo.constellation.name }}</strong>
          <span class="tile-sub">
            {{ calendarInfo.constellation.range }} · {{ calendarInfo.constellation.element }} · 守护星
            {{ calendarInfo.constellation.ruler }}
          </span>
        </div>

        <div class="info-tile">
          <span class="tile-label">生肖（按农历新年）</span>
          <strong class="tile-val">{{ calendarInfo.zodiac }}</strong>
          <span class="tile-sub">{{ calendarInfo.lunarText }}</span>
        </div>

        <div class="info-tile">
          <span class="tile-label">天干地支</span>
          <strong class="tile-val">{{ calendarInfo.yearGanZhi }}年 · {{ calendarInfo.dayGanZhi }}日</strong>
          <span class="tile-sub">年柱纳音：{{ calendarInfo.nayin }} · {{ calendarInfo.weekday }}</span>
        </div>
      </div>
      <div v-else class="error-text">请输入有效的 YYYY-MM-DD 日期</div>
    </mdui-card>

    <mdui-card class="panel-card">
      <div class="card-header">
        <strong>日期差值计算器</strong>
        <mdui-button size="small" variant="outlined" icon="swap_horiz" @click="swapDates">交换日期</mdui-button>
      </div>

      <div class="date-pair-row">
        <mdui-text-field
          class="date-field"
          label="开始日期"
          type="date"
          :value="startDate"
          @input="startDate = ($event.target as HTMLInputElement).value"
        ></mdui-text-field>
        <mdui-text-field
          class="date-field"
          label="结束日期"
          type="date"
          :value="endDate"
          @input="endDate = ($event.target as HTMLInputElement).value"
        ></mdui-text-field>
      </div>

      <div v-if="diffInfo" class="info-grid">
        <div class="info-tile">
          <span class="tile-label">相差总天数</span>
          <strong class="tile-val">{{ diffInfo.absDays }} 天</strong>
          <span class="tile-sub">
            {{
              diffInfo.direction === 'forward'
                ? `向后 +${diffInfo.totalDays} 天`
                : diffInfo.direction === 'backward'
                  ? `向前 ${diffInfo.totalDays} 天`
                  : '同一天'
            }}
          </span>
        </div>

        <div class="info-tile">
          <span class="tile-label">年月日 / 周分解</span>
          <strong class="tile-val">{{ diffInfo.years }} 年 {{ diffInfo.months }} 月 {{ diffInfo.days }} 天</strong>
          <span class="tile-sub">合 {{ diffInfo.weeks }} 周零 {{ diffInfo.remDays }} 天</span>
        </div>

        <div class="info-tile">
          <span class="tile-label">工作日与小时估算</span>
          <strong class="tile-val">工作日 {{ diffInfo.workdays }} 天</strong>
          <span class="tile-sub">
            周末 {{ diffInfo.weekendDays }} 天 · {{ diffInfo.hours.toLocaleString() }} 小时
          </span>
        </div>
      </div>
      <div v-else class="error-text">请输入有效的起止日期</div>
    </mdui-card>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { diffDates, inspectCalendarDate } from '@/core/calendarZodiac'

const todayIso = (): string => {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

const targetDate = ref(todayIso())
const startDate = ref(todayIso())
const endDate = ref(`${new Date().getFullYear()}-12-31`)

const calendarInfo = computed(() => inspectCalendarDate(targetDate.value))
const diffInfo = computed(() => diffDates(startDate.value, endDate.value))

const swapDates = (): void => {
  const prev = startDate.value
  startDate.value = endDate.value
  endDate.value = prev
}
</script>

<style scoped>
.date-row,
.date-pair-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 14px;
}

.date-field {
  flex: 1 1 220px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 10px;
}

.info-tile {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px 14px;
  border-radius: 10px;
  border: 1px solid rgba(var(--mdui-color-outline-variant), 0.55);
  background: rgba(var(--mdui-color-surface-variant), 0.16);
}

.tile-label {
  font-size: 12px;
  opacity: 0.72;
}

.tile-val {
  font-size: 18px;
  color: rgb(var(--mdui-color-primary));
}

.tile-sub {
  font-size: 12px;
  opacity: 0.78;
}
</style>
