<template>
  <div class="tool-stack">
    <mdui-card class="panel-card">
      <div class="collection-bar">
        <div class="collection-pills">
          <button
            v-for="col in state.collections"
            :key="col.id"
            type="button"
            class="cat-pill"
            :class="{ active: state.activeId === col.id }"
            @click="selectCollection(col.id)"
          >
            {{ col.name }} ({{ col.items.length }})
          </button>
        </div>
        <div class="flex-wrap-row">
          <mdui-button size="small" variant="tonal" icon="add" @click="createCollection">新建问题</mdui-button>
          <mdui-button size="small" variant="text" @click="resetDefaults">恢复默认</mdui-button>
        </div>
      </div>

      <div class="draw-stage">
        <div class="draw-question">{{ activeCollection.name || '未命名决策问题' }}</div>
        <div class="draw-result" :class="{ spinning: isSpinning }">
          {{ currentDisplay || '点击下方按钮开始抽取' }}
        </div>

        <div class="draw-actions">
          <mdui-button variant="filled" icon="casino" :disabled="enabledCount === 0" @click="spinOnce">
            {{ isSpinning ? '抽取中...' : '抽一个' }}
          </mdui-button>
          <mdui-button
            variant="tonal"
            :icon="isManualRolling ? 'stop' : 'play_arrow'"
            :disabled="enabledCount === 0"
            @click="toggleManualRoll"
          >
            {{ isManualRolling ? '停！就它了' : '连续滚动' }}
          </mdui-button>
        </div>
      </div>

      <div v-if="state.history.length > 0" class="history-section">
        <div class="history-header">
          <span>最近抽取</span>
          <mdui-button size="small" variant="text" @click="state.history = []">清空</mdui-button>
        </div>
        <div class="flex-wrap-row">
          <mdui-chip v-for="h in state.history.slice(0, 10)" :key="h.id">
            {{ h.question }} → {{ h.itemName }}
          </mdui-chip>
        </div>
      </div>
    </mdui-card>

    <mdui-card class="panel-card">
      <div class="card-header">
        <strong>问题与权重设置（自动持久化保存）</strong>
        <mdui-button
          v-if="state.collections.length > 1"
          size="small"
          variant="text"
          icon="delete_outline"
          @click="deleteActiveCollection"
        >
          删除当前问题
        </mdui-button>
      </div>

      <div class="edit-top-row">
        <mdui-text-field
          class="name-field"
          label="决策问题"
          :value="activeCollection.name"
          @input="activeCollection.name = ($event.target as HTMLInputElement).value"
        ></mdui-text-field>
        <mdui-text-field
          class="new-item-field"
          label="新增选项名称"
          placeholder="例如 看电影"
          :value="newItemName"
          @input="newItemName = ($event.target as HTMLInputElement).value"
          @keyup.enter="addSingleItem"
        ></mdui-text-field>
        <mdui-text-field
          class="weight-field"
          label="权重"
          type="number"
          :value="newItemWeight"
          @input="newItemWeight = ($event.target as HTMLInputElement).value"
          @keyup.enter="addSingleItem"
        ></mdui-text-field>
        <mdui-button variant="tonal" icon="add" @click="addSingleItem">添加</mdui-button>
        <mdui-button variant="outlined" @click="showBulk = !showBulk">
          {{ showBulk ? '收起批量导入' : '批量导入' }}
        </mdui-button>
      </div>

      <div v-if="showBulk" class="bulk-box">
        <mdui-text-field
          label="批量导入（逗号或换行分隔，支持 名称:权重，如 火锅:3, 轻食:1）"
          rows="3"
          :value="bulkText"
          @input="bulkText = ($event.target as HTMLInputElement).value"
        ></mdui-text-field>
        <div class="bulk-actions">
          <mdui-button size="small" variant="tonal" @click="importBulk(false)">追加到当前问题</mdui-button>
          <mdui-button size="small" variant="outlined" @click="importBulk(true)">覆盖当前选项</mdui-button>
        </div>
      </div>

      <div v-if="activeCollection.items.length > 0" class="item-list">
        <div v-for="(item, idx) in activeCollection.items" :key="item.id" class="item-row">
          <input v-model="item.name" type="text" class="inline-input item-name-input" aria-label="选项名称">
          <label class="weight-wrap">
            <span>权重</span>
            <input
              type="number"
              min="0"
              step="0.5"
              class="inline-input item-weight-input"
              :value="item.weight"
              @input="updateItemWeight(item, ($event.target as HTMLInputElement).value)"
            >
          </label>
          <mdui-button-icon
            icon="close"
            aria-label="删除选项"
            @click="activeCollection.items.splice(idx, 1)"
          ></mdui-button-icon>
        </div>
      </div>
      <div v-else class="empty-hint">当前问题暂无选项，请添加或批量导入</div>
    </mdui-card>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import {
  createDefaultDecisionState,
  type DecisionCollection,
  type DecisionItem,
  parseBulkItems,
  pickWeightedItem,
  restoreDecisionState,
} from '@/core/decision'
import { tipError } from '@/utils/browser'

const STORAGE_KEY = 'romitool_decision_v1'

const readInitialState = () => {
  try {
    return restoreDecisionState(localStorage.getItem(STORAGE_KEY))
  } catch {
    return createDefaultDecisionState()
  }
}

const state = reactive(readInitialState())

const currentDisplay = ref('')
const landedItem = ref<DecisionItem | null>(null)
const isSpinning = ref(false)
const isManualRolling = ref(false)

const newItemName = ref('')
const newItemWeight = ref('1')
const showBulk = ref(false)
const bulkText = ref('')

let rollTimer: number | null = null
let stopTimer: number | null = null

const activeCollection = computed(
  (): DecisionCollection => state.collections.find((c) => c.id === state.activeId) ?? state.collections[0],
)
const enabledCount = computed(
  () => activeCollection.value.items.filter((item) => item.enabled && item.weight > 0).length,
)

const clearTimers = (): void => {
  if (rollTimer !== null) {
    window.clearInterval(rollTimer)
    rollTimer = null
  }
  if (stopTimer !== null) {
    window.clearTimeout(stopTimer)
    stopTimer = null
  }
}

const recordWinner = (picked: DecisionItem): void => {
  currentDisplay.value = picked.name
  landedItem.value = picked
  state.history.unshift({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    question: activeCollection.value.name || '未命名问题',
    itemName: picked.name,
    timestamp: Date.now(),
  })
  if (state.history.length > 20) state.history.length = 20
}

const tickDisplay = (): void => {
  const candidates = activeCollection.value.items.filter((item) => item.enabled && item.weight > 0)
  if (candidates.length === 0) return
  const pick = candidates[Math.floor(Math.random() * candidates.length)]
  currentDisplay.value = pick.name
}

const spinOnce = (): void => {
  if (enabledCount.value === 0) {
    tipError('当前问题没有有效选项')
    return
  }
  clearTimers()
  isManualRolling.value = false
  isSpinning.value = true
  rollTimer = window.setInterval(tickDisplay, 75)
  stopTimer = window.setTimeout(() => {
    clearTimers()
    isSpinning.value = false
    const winner = pickWeightedItem(activeCollection.value.items, Math.random())
    if (winner) recordWinner(winner)
  }, 950)
}

const toggleManualRoll = (): void => {
  if (isManualRolling.value) {
    clearTimers()
    isManualRolling.value = false
    isSpinning.value = false
    const winner = pickWeightedItem(activeCollection.value.items, Math.random())
    if (winner) recordWinner(winner)
    return
  }
  if (enabledCount.value === 0) {
    tipError('当前问题没有有效选项')
    return
  }
  clearTimers()
  isManualRolling.value = true
  isSpinning.value = true
  rollTimer = window.setInterval(tickDisplay, 75)
}

const selectCollection = (id: string): void => {
  clearTimers()
  isSpinning.value = false
  isManualRolling.value = false
  state.activeId = id
  landedItem.value = null
  currentDisplay.value = ''
}

const createCollection = (): void => {
  const id = `custom-${Date.now()}`
  state.collections.push({
    id,
    name: `自定义问题 ${state.collections.length + 1}？`,
    items: [
      { id: `${id}-1`, name: '选项 A', weight: 1, enabled: true },
      { id: `${id}-2`, name: '选项 B', weight: 1, enabled: true },
    ],
  })
  selectCollection(id)
}

const deleteActiveCollection = (): void => {
  if (state.collections.length <= 1) return
  const idx = state.collections.findIndex((c) => c.id === state.activeId)
  if (idx === -1) return
  state.collections.splice(idx, 1)
  selectCollection(state.collections[0].id)
}

const resetDefaults = (): void => {
  clearTimers()
  isSpinning.value = false
  isManualRolling.value = false
  const def = createDefaultDecisionState()
  state.activeId = def.activeId
  state.collections = def.collections
  state.history = []
  currentDisplay.value = ''
  landedItem.value = null
}

const addSingleItem = (): void => {
  const name = newItemName.value.trim()
  if (!name) {
    tipError('请输入选项名称')
    return
  }
  const parsed = Number(newItemWeight.value)
  const weight = Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed * 10) / 10 : 1
  activeCollection.value.items.unshift({
    id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name,
    weight,
    enabled: true,
  })
  newItemName.value = ''
  newItemWeight.value = '1'
}

const updateItemWeight = (item: DecisionItem, raw: string): void => {
  const n = Number(raw)
  item.weight = Number.isFinite(n) && n >= 0 ? Math.round(n * 10) / 10 : 0
}

const importBulk = (replace: boolean): void => {
  const parsed = parseBulkItems(bulkText.value)
  if (parsed.length === 0) {
    tipError('请输入要导入的选项')
    return
  }
  if (replace) activeCollection.value.items = parsed
  else activeCollection.value.items.push(...parsed)
  bulkText.value = ''
  showBulk.value = false
}

watch(
  state,
  () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore storage quota errors
    }
  },
  { deep: true },
)

onBeforeUnmount(() => {
  clearTimers()
})
</script>

<style scoped>
.collection-bar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
}

.collection-pills {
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

.draw-stage {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 24px 16px;
  border-radius: 12px;
  background: rgba(var(--mdui-color-surface-variant), 0.22);
  gap: 10px;
}

.draw-question {
  font-size: 18px;
  font-weight: 700;
}

.draw-caption {
  font-size: 13px;
  opacity: 0.72;
}

.draw-result {
  font-size: clamp(1.6rem, 4vw, 2.4rem);
  font-weight: 700;
  min-height: 48px;
  color: rgb(var(--mdui-color-primary));
  transition: transform 0.08s ease;
}

.draw-result.spinning {
  transform: scale(1.04);
}

.draw-meta {
  font-size: 13px;
  opacity: 0.78;
}

.draw-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 6px;
}

.history-section {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px dashed rgba(var(--mdui-color-outline-variant), 0.45);
}

.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  margin-bottom: 8px;
}

.edit-top-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  margin-bottom: 12px;
}

.name-field {
  flex: 1 1 220px;
  min-width: 220px;
}

.new-item-field {
  flex: 1 1 220px;
  min-width: 220px;
}

.weight-field {
  width: 110px;
  min-width: 100px;
}

.bulk-box {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px;
}

.bulk-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.item-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
  gap: 10px;
  max-height: 440px;
  overflow-y: auto;
}

@media (max-width: 480px) {
  .item-list {
    grid-template-columns: 1fr;
  }
}

.item-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid rgba(var(--mdui-color-outline-variant), 0.55);
}

.inline-input {
  border: 1px solid rgba(var(--mdui-color-outline-variant), 0.5);
  border-radius: 6px;
  padding: 6px 10px;
  background: transparent;
  color: inherit;
  font-size: 14px;
}

.item-name-input {
  flex: 1 1 160px;
  min-width: 160px;
}

.weight-wrap {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  opacity: 0.85;
  flex-shrink: 0;
}

.item-weight-input {
  width: 72px;
  min-width: 68px;
  text-align: center;
}
</style>
