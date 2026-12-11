<template>
  <div class="tool-stack">
    <mdui-card class="panel-card">
      <div class="card-header">
        <strong>命题公式真值表与主范式分析</strong>
        <div class="toolbar-actions">
          <mdui-button size="small" variant="text" icon="backspace" :disabled="!formula" @click="backspaceFormula">
            退格
          </mdui-button>
          <mdui-button size="small" variant="text" icon="delete_sweep" :disabled="!formula" @click="formula = ''">
            清空
          </mdui-button>
        </div>
      </div>

      <div class="chip-bar">
        <mdui-button v-for="op in OPERATORS" :key="op" size="small" variant="outlined" @click="appendSymbol(op)">
          {{ op }}
        </mdui-button>
      </div>

      <div class="preset-bar">
        <mdui-chip v-for="preset in PRESETS" :key="preset.label" @click="applyFormulaPreset(preset.expr)">
          {{ preset.label }}
        </mdui-chip>
      </div>

      <mdui-text-field
        label="命题公式（支持 ¬/!/~, ∧/&, ∨/|, ⊕/^, ↑/!&, ↓/!|, ⊙/!^, →/->, ←/<-, ↔/<->, ⊤/1/T, ⊥/0/F）"
        :value="formula"
        @input="handleFormulaInput($event, (val) => (formula = val))"
      ></mdui-text-field>

      <div v-if="!analysisResult.ok" class="error-text">{{ analysisResult.error }}</div>
      <template v-else>
        <div class="summary-chips">
          <mdui-chip :style="{ color: kindColor(analysisResult.analysis.kind) }">
            {{ kindLabel(analysisResult.analysis.kind) }}
          </mdui-chip>
          <mdui-chip>变元数：{{ analysisResult.analysis.variables.length }} / {{ MAX_LOGIC_VARS }}</mdui-chip>
          <mdui-chip>可满足：{{ analysisResult.analysis.satisfiable ? '是' : '否' }}</mdui-chip>
        </div>

        <div class="nf-grid">
          <mdui-card variant="outlined" class="nf-card">
            <div class="nf-header">
              <strong>主析取范式（PDNF）</strong>
              <mdui-button
                size="small"
                variant="text"
                icon="content_copy"
                @click="copyContent(analysisResult.analysis.pdnf)"
              >
                复制
              </mdui-button>
            </div>
            <div class="nf-expr">{{ analysisResult.analysis.pdnf }}</div>
          </mdui-card>

          <mdui-card variant="outlined" class="nf-card">
            <div class="nf-header">
              <strong>主合取范式（PCNF）</strong>
              <mdui-button
                size="small"
                variant="text"
                icon="content_copy"
                @click="copyContent(analysisResult.analysis.pcnf)"
              >
                复制
              </mdui-button>
            </div>
            <div class="nf-expr">{{ analysisResult.analysis.pcnf }}</div>
          </mdui-card>
        </div>

        <div class="table-wrap">
          <table class="truth-table">
            <thead>
              <tr>
                <th v-for="v in analysisResult.analysis.variables" :key="v">{{ v }}</th>
                <th>结果</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, idx) in analysisResult.analysis.rows" :key="idx">
                <td
                  v-for="v in analysisResult.analysis.variables"
                  :key="v"
                  :class="row.assignment[v] ? 'val-t' : 'val-f'"
                >
                  {{ row.assignment[v] ? 'T' : 'F' }}
                </td>
                <td :class="row.result ? 'val-t val-result' : 'val-f val-result'">
                  {{ row.result ? 'T' : 'F' }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>
    </mdui-card>

    <mdui-card class="panel-card">
      <div class="card-header">
        <strong>双式逻辑等价与蕴含检验</strong>
        <div class="toolbar-actions">
          <mdui-button size="small" variant="text" icon="swap_horiz" @click="swapCompareFormulas">交换 A/B</mdui-button>
        </div>
      </div>

      <div class="compare-grid">
        <mdui-text-field
          label="前提式 A"
          :value="formulaA"
          @input="handleFormulaInput($event, (val) => (formulaA = val))"
        ></mdui-text-field>
        <mdui-text-field
          label="结论式 B"
          :value="formulaB"
          @input="handleFormulaInput($event, (val) => (formulaB = val))"
        ></mdui-text-field>
      </div>

      <div v-if="!compareResult.ok" class="error-text">{{ compareResult.error }}</div>
      <div v-else class="compare-results">
        <div>
          <strong>逻辑等价（A ↔ B）：</strong>
          <span :style="{ color: compareResult.comparison.equivalent ? 'green' : 'crimson' }">
            {{
              compareResult.comparison.equivalent
                ? '成立'
                : `不成立（反例：${formatCounterexample(compareResult.comparison.equivalenceCounterexample)}）`
            }}
          </span>
        </div>
        <div>
          <strong>逻辑蕴含（A ⊨ B）：</strong>
          <span :style="{ color: compareResult.comparison.entails ? 'green' : 'crimson' }">
            {{
              compareResult.comparison.entails
                ? '成立'
                : `不成立（反例：${formatCounterexample(compareResult.comparison.entailmentCounterexample)}）`
            }}
          </span>
        </div>
        <div>
          <strong>反向蕴含（B ⊨ A）：</strong>
          <span :style="{ color: compareResult.comparison.reverseEntails ? 'green' : 'crimson' }">
            {{
              compareResult.comparison.reverseEntails
                ? '成立'
                : `不成立（反例：${formatCounterexample(compareResult.comparison.reverseEntailmentCounterexample)}）`
            }}
          </span>
        </div>
      </div>
    </mdui-card>

    <mdui-card class="panel-card">
      <div class="card-header">
        <strong>符号与推理概念速览</strong>
      </div>

      <div class="table-wrap" style="margin-top: 0;">
        <table class="truth-table note-table">
          <thead>
            <tr>
              <th>符号 / 写法</th>
              <th>名称与层面</th>
              <th>判定机制</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>A → B</td>
              <td>实质蕴含（对象语言联结词）</td>
              <td>公式内部的真值函数，仅当 A=T 且 B=F 时为 F，在真值表中占一列。</td>
            </tr>
            <tr>
              <td>A ⊨ B</td>
              <td>语义蕴含 / 逻辑后承（模型论）</td>
              <td>元语言断言：在所有使 A 为 ⊤ 的真值指派下 B 均为 ⊤，等价于 ⊨ (A → B)。</td>
            </tr>
            <tr>
              <td>A ⊢ B</td>
              <td>语法推导 / 可证性（证明论）</td>
              <td>元语言断言：仅按公理与推理规则经有穷步符号变换由 A 推出 B（不依赖真值赋值）。</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="note-list">
        <div>
          <strong>可靠性（Soundness，⊢ ⇒ ⊨）：</strong
          >凡能通过推理规则证明的结论在所有真值指派下必为真，规则不会推出假命题。
        </div>
        <div>
          <strong>完备性（Completeness，⊨ ⇒ ⊢）：</strong
          >凡在所有真值指派下均成立的语义真理都能经有穷步规则推导得出（经典命题逻辑同时满足可靠性与完备性，故 ⊢ 与 ⊨
          外延等价）。
        </div>
      </div>
    </mdui-card>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import {
  analyzeFormula,
  compareFormulas,
  type FormulaKind,
  MAX_LOGIC_VARS,
  normalizeAsciiLogicInput,
} from '@/core/logic'
import { copyContent } from '@/utils/browser'

const OPERATORS = ['¬', '∧', '∨', '⊕', '↑', '↓', '⊙', '→', '←', '↛', '↔', '⊤', '⊥', '(', ')']
const PRESETS = [
  { label: '排中律', expr: 'P ∨ ¬P' },
  { label: '矛盾律', expr: 'P ∧ ¬P' },
  { label: '双重否定', expr: '¬¬P ↔ P' },
  { label: '蕴含展开', expr: '(P → Q) ↔ (¬P ∨ Q)' },
  { label: '逆否命题', expr: '(P → Q) ↔ (¬Q → ¬P)' },
  { label: '肯定前件', expr: '(P ∧ (P → Q)) → Q' },
  { label: '否定后件', expr: '((P → Q) ∧ ¬Q) → ¬P' },
  { label: '假言三段论', expr: '((P → Q) ∧ (Q → R)) → (P → R)' },
  { label: '析取三段论', expr: '((P ∨ Q) ∧ ¬P) → Q' },
  { label: '构造二难', expr: '((P → Q) ∧ (R → S) ∧ (P ∨ R)) → (Q ∨ S)' },
  { label: '德摩根律·与', expr: '¬(P ∧ Q) ↔ (¬P ∨ ¬Q)' },
  { label: '德摩根律·或', expr: '¬(P ∨ Q) ↔ (¬P ∧ ¬Q)' },
  { label: '分配律', expr: '(P ∧ (Q ∨ R)) ↔ ((P ∧ Q) ∨ (P ∧ R))' },
  { label: '吸收律', expr: '(P ∨ (P ∧ Q)) ↔ P' },
  { label: '导出律', expr: '((P ∧ Q) → R) ↔ (P → (Q → R))' },
  { label: '反证法', expr: '((¬P → Q) ∧ (¬P → ¬Q)) → P' },
  { label: '归谬律', expr: '(P → ⊥) ↔ ¬P' },
  { label: '皮尔士定律', expr: '((P → Q) → P) → P' },
  { label: '与非完备性', expr: '(P → Q) ↔ (P ↑ (Q ↑ Q))' },
]

const DEFAULT_FORMULA_A = 'P → Q'
const DEFAULT_FORMULA_B = '¬Q → ¬P'

const formula = ref('(P → Q) ∧ (Q → R)')
const formulaA = ref(DEFAULT_FORMULA_A)
const formulaB = ref(DEFAULT_FORMULA_B)

const handleFormulaInput = (event: Event, assign: (val: string) => void): void => {
  const field = event.target as HTMLElement & { value?: string; selectionStart?: number | null }
  const raw = field.value ?? ''
  const cursor = typeof field.selectionStart === 'number' ? field.selectionStart : null
  const normalized = normalizeAsciiLogicInput(raw, cursor)
  assign(normalized.text)
  if (normalized.text !== raw) {
    nextTick().then(() => {
      field.value = normalized.text
      const inputEl = field.shadowRoot?.querySelector('input')
      if (inputEl && cursor !== null) inputEl.setSelectionRange(normalized.cursor, normalized.cursor)
    })
  }
}

const analysisResult = computed(() => analyzeFormula(formula.value, MAX_LOGIC_VARS))
const compareResult = computed(() => compareFormulas(formulaA.value, formulaB.value, MAX_LOGIC_VARS))

const appendSymbol = (sym: string): void => {
  formula.value = `${formula.value}${sym}`
}

const backspaceFormula = (): void => {
  formula.value = formula.value.slice(0, -1)
}

const applyFormulaPreset = (expr: string): void => {
  formula.value = expr
}

const swapCompareFormulas = (): void => {
  const prevA = formulaA.value
  formulaA.value = formulaB.value
  formulaB.value = prevA
}

const kindLabel = (kind: FormulaKind): string =>
  kind === 'tautology' ? '重言式（永真）' : kind === 'contradiction' ? '矛盾式（永假）' : '可满足（偶然式）'

const kindColor = (kind: FormulaKind): string =>
  kind === 'tautology' ? 'green' : kind === 'contradiction' ? 'crimson' : 'inherit'

const formatCounterexample = (env: Record<string, boolean> | undefined): string =>
  env === void 0
    ? ''
    : Object.entries(env)
        .map(([k, v]) => `${k}=${v ? 'T' : 'F'}`)
        .join(', ')
</script>

<style scoped>
.tool-stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.panel-card {
  width: 100%;
  padding: 16px;
}

.card-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}

.toolbar-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.chip-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 8px;
}

.preset-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
}

.error-text {
  color: rgb(var(--mdui-color-error));
  margin-top: 10px;
  font-size: 0.9rem;
}

.summary-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  margin-top: 12px;
}

.nf-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 10px;
  margin-top: 12px;
}

.nf-card {
  padding: 12px;
}

.nf-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.nf-expr {
  font-family: monospace;
  word-break: break-all;
}

.table-wrap {
  overflow-x: auto;
  margin-top: 12px;
}

.truth-table {
  width: 100%;
  border-collapse: collapse;
  text-align: center;
  font-family: monospace;
}

.truth-table th,
.truth-table td {
  border: 1px solid rgba(var(--mdui-color-outline-variant), 0.55);
  padding: 6px 10px;
}

.val-t {
  color: green;
  font-weight: 600;
}

.val-f {
  color: crimson;
  font-weight: 600;
}

.val-result {
  font-weight: 700;
}

.compare-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 10px;
}

.compare-results {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 12px;
}

.note-table th:last-child,
.note-table td:last-child {
  text-align: left;
  font-family: inherit;
}

.note-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 12px;
  font-size: 0.92rem;
}
</style>
