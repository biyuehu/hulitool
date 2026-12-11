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
        label="命题公式（支持 ¬/!/~, ∧/&, ∨/|, ⊕/^, →/->, ↔/<->, 1/T, 0/F）"
        :value="formula"
        @input="formula = ($event.target as HTMLInputElement).value"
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
                <td v-for="v in analysisResult.analysis.variables" :key="v">
                  {{ row.assignment[v] ? 'T' : 'F' }}
                </td>
                <td :style="{ fontWeight: '700', color: row.result ? 'green' : 'crimson' }">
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
          <mdui-button size="small" variant="text" icon="restart_alt" @click="resetCompareFormulas">默认式</mdui-button>
        </div>
      </div>

      <div class="compare-grid">
        <mdui-text-field
          label="前提式 A"
          :value="formulaA"
          @input="formulaA = ($event.target as HTMLInputElement).value"
        ></mdui-text-field>
        <mdui-text-field
          label="结论式 B"
          :value="formulaB"
          @input="formulaB = ($event.target as HTMLInputElement).value"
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
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { analyzeFormula, compareFormulas, type FormulaKind, MAX_LOGIC_VARS } from '@/core/logic'
import { copyContent } from '@/utils/browser'

const OPERATORS = ['¬', '∧', '∨', '⊕', '→', '↔', '(', ')']
const PRESETS = [
  { label: '蕴含展开', expr: '(P → Q) ↔ (¬P ∨ Q)' },
  { label: '德摩根律', expr: '¬(P ∧ Q) ↔ (¬P ∨ ¬Q)' },
  { label: '排中律', expr: 'P ∨ ¬P' },
  { label: '三段论', expr: '((P → Q) ∧ (Q → R)) → (P → R)' },
]

const DEFAULT_FORMULA_A = 'P → Q'
const DEFAULT_FORMULA_B = '¬Q → ¬P'

const formula = ref('(P → Q) ∧ (Q → R)')
const formulaA = ref(DEFAULT_FORMULA_A)
const formulaB = ref(DEFAULT_FORMULA_B)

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

const resetCompareFormulas = (): void => {
  formulaA.value = DEFAULT_FORMULA_A
  formulaB.value = DEFAULT_FORMULA_B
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
  color: var(--mdui-color-error, #ba1a1a);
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
  border: 1px solid color-mix(in srgb, var(--mdui-color-outline-variant, #c4c6d0) 55%, transparent);
  padding: 6px 10px;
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
</style>
