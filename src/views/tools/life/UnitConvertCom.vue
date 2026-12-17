<template>
  <div class="tool-stack">
    <mdui-card class="panel-card">
      <div class="cat-pills">
        <button
          v-for="cat in UNIT_CATEGORIES"
          :key="cat.id"
          type="button"
          class="cat-pill"
          :class="{ active: activeTab === cat.id }"
          @click="selectCategory(cat.id)"
        >
          {{ cat.label }}
        </button>
        <button type="button" class="cat-pill" :class="{ active: activeTab === 'bmi' }" @click="activeTab = 'bmi'">
          BMI 体征
        </button>
      </div>
    </mdui-card>

    <template v-if="activeTab !== 'bmi'">
      <mdui-card class="panel-card">
        <div class="input-row">
          <mdui-text-field
            class="val-field"
            label="输入数值"
            type="number"
            :value="activeCatState.value"
            @input="activeCatState.value = ($event.target as HTMLInputElement).value"
          ></mdui-text-field>
          <mdui-select
            v-if="currentCategory"
            class="unit-select"
            label="输入单位"
            :value="activeCatState.unitId"
            @change="activeCatState.unitId = ($event.target as HTMLInputElement).value"
          >
            <mdui-menu-item v-for="u in currentCategory.units" :key="u.id" :value="u.id">
              {{ u.label }} ({{ u.symbol }})
            </mdui-menu-item>
          </mdui-select>
        </div>

        <div class="unit-grid">
          <button
            v-for="row in convertedRows"
            :key="row.id"
            type="button"
            class="unit-card"
            :class="{ active: row.id === activeCatState.unitId }"
            title="点击复制换算结果"
            @click="copyContent(row.formatted)"
          >
            <span class="unit-name">{{ row.label }} ({{ row.symbol }})</span>
            <strong class="unit-val">{{ row.formatted }}</strong>
          </button>
        </div>
      </mdui-card>
    </template>

    <template v-else>
      <mdui-card class="panel-card">
        <div class="card-header">
          <strong>BMI 身体质量指数计算</strong>
          <mdui-select
            class="std-select"
            label="参考标准"
            :value="bmiStandard"
            @change="bmiStandard = ($event.target as HTMLInputElement).value as BmiStandard"
          >
            <mdui-menu-item value="cn">中国成人标准 (18.5–23.9)</mdui-menu-item>
            <mdui-menu-item value="who">WHO 国际标准 (18.5–24.9)</mdui-menu-item>
          </mdui-select>
        </div>

        <div class="input-row">
          <mdui-text-field
            class="val-field"
            label="身高 (cm)"
            type="number"
            :value="heightCm"
            @input="heightCm = ($event.target as HTMLInputElement).value"
          ></mdui-text-field>
          <mdui-text-field
            class="val-field"
            label="体重 (kg)"
            type="number"
            :value="weightKg"
            @input="weightKg = ($event.target as HTMLInputElement).value"
          ></mdui-text-field>
        </div>

        <div v-if="bmiResult" class="bmi-grid">
          <div class="bmi-tile">
            <span class="tile-label">BMI 指数</span>
            <strong class="tile-val">{{ bmiResult.bmi }}</strong>
            <span class="bmi-badge" :class="`tone-${bmiResult.tone}`">{{ bmiResult.category }}</span>
          </div>
          <div class="bmi-tile">
            <span class="tile-label">标准健康体重区间</span>
            <strong class="tile-val">{{ bmiResult.healthyMinKg }} – {{ bmiResult.healthyMaxKg }} kg</strong>
            <span class="tile-sub">
              {{
                bmiResult.deltaKg === 0
                  ? '当前体重处于标准健康区间内'
                  : bmiResult.category === '偏瘦'
                    ? `距离标准下限还差 +${bmiResult.deltaKg} kg`
                    : `超出标准上限 ${bmiResult.deltaKg} kg`
              }}
            </span>
          </div>
        </div>
        <div v-else class="error-text">请输入大于 0 的有效身高与体重</div>
      </mdui-card>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { type BmiStandard, computeBmi, convertUnitCategory, UNIT_CATEGORIES } from '@/core/unitConvert'
import { copyContent } from '@/utils/browser'

const DEFAULT_UNITS: Record<string, string> = {
  length: 'm',
  mass: 'kg',
  area: 'm2',
  volume: 'l',
  temperature: 'c',
  speed: 'kmh',
  time: 'min',
  storage: 'gb',
  pressure: 'kpa',
  energy: 'kcal',
  density: 'gcm3',
  force: 'n',
  current: 'a',
  voltage: 'v',
  resistance: 'ohm',
  power: 'w',
  capacitance: 'uf',
  charge: 'mah',
  amount: 'mol',
}

const activeTab = ref(UNIT_CATEGORIES[0].id)
const catStates = reactive<Record<string, { value: string; unitId: string }>>(
  Object.fromEntries(
    UNIT_CATEGORIES.map((cat) => [cat.id, { value: '1', unitId: DEFAULT_UNITS[cat.id] ?? cat.units[0].id }]),
  ),
)

const bmiStandard = ref<BmiStandard>('cn')
const heightCm = ref('172')
const weightKg = ref('65')

const currentCategory = computed(() => UNIT_CATEGORIES.find((c) => c.id === activeTab.value) ?? UNIT_CATEGORIES[0])
const activeCatState = computed(() => catStates[currentCategory.value.id])

const selectCategory = (id: string): void => {
  activeTab.value = id
}

const convertedRows = computed(() => {
  const st = activeCatState.value
  const num = Number(st.value)
  if (st.value.trim() === '' || Number.isNaN(num)) return []
  return convertUnitCategory(activeTab.value, st.unitId, num)
})

const bmiResult = computed(() => computeBmi(Number(heightCm.value), Number(weightKg.value), bmiStandard.value))
</script>

<style scoped>
.cat-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.cat-pill {
  padding: 6px 13px;
  border-radius: 999px;
  border: 1px solid rgba(var(--mdui-color-outline-variant), 0.7);
  background: transparent;
  color: inherit;
  font-size: 13px;
  cursor: pointer;
}

.cat-pill.active {
  border-color: rgb(var(--mdui-color-primary));
  background: rgba(var(--mdui-color-primary), 0.14);
  color: rgb(var(--mdui-color-primary));
  font-weight: 600;
}

.input-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 14px;
}

.val-field {
  flex: 1 1 200px;
}

.unit-select {
  width: 220px;
}

.std-select {
  width: 250px;
}

.unit-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
  gap: 8px;
}

.unit-card {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid rgba(var(--mdui-color-outline-variant), 0.55);
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
}

.unit-card:hover,
.unit-card.active {
  border-color: rgb(var(--mdui-color-primary));
  background: rgba(var(--mdui-color-primary), 0.08);
}

.unit-name {
  font-size: 12px;
  opacity: 0.75;
}

.unit-val {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 16px;
  word-break: break-all;
}

.bmi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 10px;
}

.bmi-tile {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 14px;
  border-radius: 10px;
  border: 1px solid rgba(var(--mdui-color-outline-variant), 0.55);
  background: rgba(var(--mdui-color-surface-variant), 0.16);
}

.tile-label {
  font-size: 12px;
  opacity: 0.72;
}

.tile-val {
  font-size: 20px;
}

.tile-sub {
  font-size: 12px;
  opacity: 0.78;
}

.bmi-badge {
  align-self: flex-start;
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
}

.tone-ok {
  background: rgba(46, 125, 50, 0.16);
  color: #2e7d32;
}

.tone-info {
  background: rgba(2, 136, 209, 0.16);
  color: #0288d1;
}

.tone-warn {
  background: rgba(237, 108, 2, 0.16);
  color: #ed6c02;
}

.tone-err {
  background: rgba(198, 40, 40, 0.16);
  color: #c62828;
}
</style>
