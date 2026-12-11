<template>
  <div class="tool-stack">
    <div class="random-grid">
      <mdui-card class="panel-card">
        <h4 class="card-heading">参数设置</h4>
        <div class="param-fields">
          <mdui-text-field
            label="最小值"
            type="number"
            :value="String(min)"
            @input="min = Number(($event.target as HTMLInputElement).value)"
          ></mdui-text-field>
          <mdui-text-field
            label="最大值"
            type="number"
            :value="String(max)"
            @input="max = Number(($event.target as HTMLInputElement).value)"
          ></mdui-text-field>
          <mdui-text-field
            label="生成数量"
            type="number"
            :value="String(nums)"
            @input="nums = Number(($event.target as HTMLInputElement).value)"
          ></mdui-text-field>
        </div>

        <div class="option-row">
          <mdui-checkbox :checked="isrepeat" @change="isrepeat = ($event.target as HTMLInputElement).checked">
            允许重复
          </mdui-checkbox>
          <div class="preset-chips">
            <mdui-chip @click="applyPreset(1, 100, 10, false)">1-100 抽 10 个</mdui-chip>
            <mdui-chip @click="applyPreset(1, 6, 3, true)">骰子 ×3</mdui-chip>
          </div>
        </div>

        <div class="action-row">
          <mdui-button variant="filled" icon="casino" @click="generate">生成随机数</mdui-button>
          <mdui-button variant="text" icon="clear_all" :disabled="result.length === 0" @click="result = []">
            清空结果
          </mdui-button>
        </div>
      </mdui-card>

      <mdui-card class="panel-card">
        <div class="result-header">
          <h4 class="card-heading">生成结果（{{ result.length }}）</h4>
          <mdui-button
            v-if="result.length > 0"
            size="small"
            variant="text"
            icon="content_copy"
            @click="copyContent(result.join(', '))"
          >
            复制全部
          </mdui-button>
        </div>

        <div v-if="result.length > 0" class="num-list">
          <span v-for="(num, idx) in result" :key="`${idx}-${num}`" class="num-pill">{{ num }}</span>
        </div>
        <div v-else class="empty-hint">点击“生成随机数”获取结果</div>
      </mdui-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { copyContent } from '@/utils/browser'

const generateRandomNumbers = (min = 1, max = 50, nums = 5, repeat = false): number[] => {
  if (max < min || nums <= 0) return []
  const output: number[] = []
  if (repeat) {
    for (let i = 0; i < nums; i++) output.push(Math.floor(Math.random() * (max - min + 1) + min))
  } else {
    const pool: number[] = []
    for (let i = min; i <= max; i++) pool.push(i)
    for (let i = 0; i < nums && pool.length > 0; i++) {
      const index = Math.floor(Math.random() * pool.length)
      output.push(pool[index])
      pool.splice(index, 1)
    }
  }
  return output
}

const min = ref<number>(0)
const max = ref<number>(50)
const nums = ref<number>(5)
const isrepeat = ref<boolean>(false)
const result = ref<number[]>([])

const generate = (): void => {
  result.value = generateRandomNumbers(min.value, max.value, nums.value, isrepeat.value)
}

const applyPreset = (nextMin: number, nextMax: number, nextNums: number, repeat: boolean): void => {
  min.value = nextMin
  max.value = nextMax
  nums.value = nextNums
  isrepeat.value = repeat
  generate()
}
</script>

<style scoped>
.tool-stack {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.random-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
  gap: 14px;
  align-items: start;
}

.panel-card {
  width: 100%;
  padding: 16px;
}

.card-heading {
  margin: 0 0 12px;
  font-weight: 600;
}

.param-fields {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 10px;
}

.option-row {
  margin-top: 12px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.preset-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.action-row {
  margin-top: 14px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.result-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}

.result-header .card-heading {
  margin: 0;
}

.num-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.num-pill {
  font-family: monospace;
  font-weight: 600;
  padding: 6px 12px;
  border-radius: 10px;
  background: color-mix(in srgb, var(--mdui-color-primary-container, #d1e4ff) 65%, transparent);
  color: var(--mdui-color-on-surface, #1a1c1e);
}

.empty-hint {
  font-size: 0.88rem;
  opacity: 0.68;
  padding: 12px 0;
}
</style>
