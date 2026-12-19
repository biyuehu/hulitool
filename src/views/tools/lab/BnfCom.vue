<template>
  <div class="bnf-page">
    <div class="preset-bar">
      <span class="preset-label">示例文法：</span>
      <button
        v-for="preset in BNF_PRESETS"
        :key="preset.id"
        type="button"
        class="preset-chip"
        :class="{ active: activePresetId === preset.id }"
        @click="applyPreset(preset)"
      >
        {{ preset.name }}
      </button>
    </div>

    <mdui-card class="panel-card">
      <div class="card-header">
        <strong>BNF / EBNF 文法定义</strong>
        <span v-if="compileError" class="status-err">{{ compileError }}</span>
        <span v-else-if="compiled" class="status-ok">
          已编译 {{ compiled.nonTerminals.length }} 个非终结符 / {{ compiled.rules.length }} 条 CFG 规则
        </span>
      </div>

      <mdui-text-field
        class="mono-field"
        label='支持 <rule> ::= ...、"字面量"、[a-z0-9]、( )、*、+、?、|'
        rows="9"
        :value="grammarText"
        @input="onGrammarInput(($event.target as HTMLInputElement).value)"
      ></mdui-text-field>
    </mdui-card>

    <mdui-card class="panel-card">
      <div class="test-controls">
        <mdui-select
          v-if="compiled"
          label="起始非终结符"
          class="start-select"
          :value="activeStart"
          @change="startSymbol = ($event.target as HTMLInputElement).value"
        >
          <mdui-menu-item v-for="nt in compiled.nonTerminals" :key="nt" :value="nt">&lt;{{ nt }}&gt;</mdui-menu-item>
        </mdui-select>

        <mdui-text-field
          class="test-input mono-field"
          label="待匹配输入串"
          :value="testInput"
          @input="testInput = ($event.target as HTMLInputElement).value"
        ></mdui-text-field>

        <mdui-button variant="tonal" icon="shuffle" :disabled="!compiled" @click="generateSample">
          随机生成
        </mdui-button>
        <mdui-button variant="outlined" icon="share" :disabled="!grammarText.trim()" @click="copyShareUrl">
          分享 URL
        </mdui-button>
      </div>

      <div v-if="parseResult" class="result-banner" :class="parseResult.ok ? 'banner-ok' : 'banner-err'">
        <strong>{{ parseResult.ok ? '匹配成功' : '匹配失败' }}</strong>
        <span v-if="!parseResult.ok">{{ parseResult.error }}</span>
      </div>
    </mdui-card>

    <mdui-card v-if="treeRows.length > 0" class="panel-card">
      <div class="card-header">
        <strong>语法派生树（Parse Tree）</strong>
        <span class="tree-count">{{ treeRows.length }} 个节点</span>
      </div>
      <div class="tree-list">
        <div
          v-for="(row, idx) in treeRows"
          :key="idx"
          class="tree-row"
          :style="{ paddingLeft: `${row.depth * 18 + 8}px` }"
        >
          <span class="tree-badge" :class="row.kind === 'nt' ? 'badge-nt' : 'badge-term'">
            {{ row.kind === 'nt' ? `<${row.label}>` : row.label }}
          </span>
          <code v-if="row.kind === 'nt' && row.text" class="tree-span">{{ row.text }}</code>
        </div>
      </div>
    </mdui-card>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import {
  BNF_PRESETS,
  type BnfPreset,
  type CompiledGrammar,
  compileBnfGrammar,
  decodeBnfShare,
  encodeBnfShare,
  generateRandomSentence,
  type ParseTreeNode,
  parseWithEarley,
} from '@/core/bnf'
import { copyContent } from '@/utils/browser'

interface FlatTreeRow {
  depth: number
  label: string
  kind: 'nt' | 'terminal'
  text: string
}

const STORAGE_KEY = 'romitool_bnf_state_v1'
const route = useRoute()

const activePresetId = ref(BNF_PRESETS[0].id)
const grammarText = ref(BNF_PRESETS[0].grammar)
const startSymbol = ref(BNF_PRESETS[0].startSymbol)
const testInput = ref(BNF_PRESETS[0].sampleInput)

const restoreState = (): void => {
  if (typeof route.query.s === 'string') {
    const shared = decodeBnfShare(route.query.s)
    if (shared) {
      activePresetId.value = ''
      grammarText.value = shared.grammar
      startSymbol.value = shared.startSymbol
      testInput.value = shared.input
      return
    }
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return
    const saved = JSON.parse(raw) as {
      presetId?: string
      grammar?: string
      startSymbol?: string
      input?: string
    }
    if (typeof saved.grammar === 'string') {
      activePresetId.value = typeof saved.presetId === 'string' ? saved.presetId : ''
      grammarText.value = saved.grammar
      if (typeof saved.startSymbol === 'string') startSymbol.value = saved.startSymbol
      if (typeof saved.input === 'string') testInput.value = saved.input
    }
  } catch {
    // Ignore invalid stored state
  }
}

restoreState()

watch([activePresetId, grammarText, startSymbol, testInput], () => {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        presetId: activePresetId.value,
        grammar: grammarText.value,
        startSymbol: startSymbol.value,
        input: testInput.value,
      }),
    )
  } catch {
    // Ignore storage quota errors
  }
})

const compiledState = computed((): { grammar: CompiledGrammar | null; error: string } => {
  try {
    return { grammar: compileBnfGrammar(grammarText.value), error: '' }
  } catch (err) {
    return { grammar: null, error: err instanceof Error ? err.message : '文法编译失败' }
  }
})

const compiled = computed(() => compiledState.value.grammar)
const compileError = computed(() => compiledState.value.error)

const activeStart = computed(() => {
  const g = compiled.value
  if (!g) return ''
  return g.nonTerminals.includes(startSymbol.value) ? startSymbol.value : g.startSymbol
})

const parseResult = computed(() => {
  const g = compiled.value
  if (!g) return null
  return parseWithEarley(g, testInput.value, activeStart.value)
})

const flattenTree = (node: ParseTreeNode, depth: number, out: FlatTreeRow[]): void => {
  out.push({ depth, label: node.label, kind: node.kind, text: node.text })
  for (const child of node.children) flattenTree(child, depth + 1, out)
}

const treeRows = computed((): FlatTreeRow[] => {
  const res = parseResult.value
  if (res === null) return []
  if (!res.ok || !res.tree) return []
  const rows: FlatTreeRow[] = []
  flattenTree(res.tree, 0, rows)
  return rows.slice(0, 300)
})

const onGrammarInput = (val: string): void => {
  activePresetId.value = ''
  grammarText.value = val
}

const applyPreset = (preset: BnfPreset): void => {
  activePresetId.value = preset.id
  grammarText.value = preset.grammar
  startSymbol.value = preset.startSymbol
  testInput.value = preset.sampleInput
}

const generateSample = (): void => {
  const g = compiled.value
  if (!g) return
  let next = generateRandomSentence(g, activeStart.value)
  for (let i = 0; i < 12 && next === testInput.value; i++) {
    next = generateRandomSentence(g, activeStart.value)
  }
  testInput.value = next
}

const copyShareUrl = (): void => {
  const token = encodeBnfShare({
    grammar: grammarText.value,
    startSymbol: activeStart.value,
    input: testInput.value,
  })
  void copyContent(`${window.location.href.split('?')[0]}?s=${token}`)
}
</script>

<style scoped>
.bnf-page {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.preset-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.preset-label {
  font-size: 13px;
  opacity: 0.78;
}

.preset-chip {
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid rgba(var(--mdui-color-outline-variant), 0.7);
  background: transparent;
  color: inherit;
  font-size: 13px;
  cursor: pointer;
}

.preset-chip.active {
  border-color: rgb(var(--mdui-color-primary));
  background: rgba(var(--mdui-color-primary), 0.12);
  color: rgb(var(--mdui-color-primary));
}

.panel-card {
  width: 100%;
  padding: 16px;
}

.card-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.status-ok {
  font-size: 12px;
  color: #2e7d32;
}

.status-err {
  font-size: 12px;
  color: rgb(var(--mdui-color-error));
}

.mono-field {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}

.test-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.start-select {
  width: 160px;
}

.test-input {
  flex: 1 1 260px;
}

.result-banner {
  margin-top: 12px;
  padding: 10px 12px;
  border-radius: 8px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  font-size: 13px;
}

.banner-ok {
  background: rgba(46, 125, 50, 0.14);
  color: #2e7d32;
}

.banner-err {
  background: rgba(198, 40, 40, 0.14);
  color: rgb(var(--mdui-color-error));
}

.tree-count {
  font-size: 12px;
  opacity: 0.72;
}

.tree-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  max-height: 360px;
  overflow-y: auto;
}

.tree-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-top: 3px;
  padding-bottom: 3px;
  border-left: 1px dashed rgba(var(--mdui-color-outline-variant), 0.5);
}

.tree-badge {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
  padding: 2px 7px;
  border-radius: 5px;
}

.badge-nt {
  background: rgba(var(--mdui-color-primary), 0.14);
  color: rgb(var(--mdui-color-primary));
  font-weight: 600;
}

.badge-term {
  background: rgba(var(--mdui-color-surface-variant), 0.5);
}

.tree-span {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
  opacity: 0.75;
}
</style>
