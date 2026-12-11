<template>
  <div style="display: flex; flex-direction: column; gap: 16px;">
    <mdui-card style="width: 100%; padding: 16px;">
      <strong style="display: block; margin-bottom: 10px;">命题公式真值表与主范式分析</strong>
      <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px;">
        <mdui-button v-for="op in OPERATORS" :key="op" size="small" variant="outlined" @click="appendSymbol(op)">
          {{ op }}
        </mdui-button>
        <mdui-button
          v-for="preset in PRESETS"
          :key="preset.label"
          size="small"
          variant="text"
          @click="formula = preset.expr"
        >
          {{ preset.label }}
        </mdui-button>
      </div>

      <mdui-text-field
        label="命题公式（支持 ¬/!/~, ∧/&, ∨/|, ⊕/^, →/->, ↔/<->, 1/T, 0/F）"
        :value="formula"
        @input="formula = ($event.target as HTMLInputElement).value"
      ></mdui-text-field>

      <div v-if="!analysisResult.ok" style="color: red; margin-top: 10px;">{{ analysisResult.error }}</div>
      <template v-else>
        <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-top: 12px;">
          <mdui-chip :style="{ color: kindColor(analysisResult.analysis.kind) }">
            {{ kindLabel(analysisResult.analysis.kind) }}
          </mdui-chip>
          <mdui-chip>变元数：{{ analysisResult.analysis.variables.length }} / {{ MAX_LOGIC_VARS }}</mdui-chip>
          <mdui-chip>可满足：{{ analysisResult.analysis.satisfiable ? '是' : '否' }}</mdui-chip>
        </div>

        <div
          style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 10px; margin-top: 12px;"
        >
          <mdui-card variant="outlined" style="padding: 12px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
              <strong>主析取范式（PDNF）</strong>
              <mdui-button
                size="small"
                variant="text"
                icon="content_copy"
                @click="copyContent(analysisResult.analysis.pdnf)"
                >复制</mdui-button
              >
            </div>
            <div style="font-family: monospace; word-break: break-all;">{{ analysisResult.analysis.pdnf }}</div>
          </mdui-card>

          <mdui-card variant="outlined" style="padding: 12px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
              <strong>主合取范式（PCNF）</strong>
              <mdui-button
                size="small"
                variant="text"
                icon="content_copy"
                @click="copyContent(analysisResult.analysis.pcnf)"
                >复制</mdui-button
              >
            </div>
            <div style="font-family: monospace; word-break: break-all;">{{ analysisResult.analysis.pcnf }}</div>
          </mdui-card>
        </div>

        <div style="overflow-x: auto; margin-top: 12px;">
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

    <mdui-card style="width: 100%; padding: 16px;">
      <strong style="display: block; margin-bottom: 10px;">双式逻辑等价与蕴含检验</strong>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 10px;">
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

      <div v-if="!compareResult.ok" style="color: red; margin-top: 10px;">{{ compareResult.error }}</div>
      <div v-else style="display: flex; flex-direction: column; gap: 8px; margin-top: 12px;">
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

const formula = ref('(P → Q) ∧ (Q → R)')
const formulaA = ref('P → Q')
const formulaB = ref('¬Q → ¬P')

const analysisResult = computed(() => analyzeFormula(formula.value, MAX_LOGIC_VARS))
const compareResult = computed(() => compareFormulas(formulaA.value, formulaB.value, MAX_LOGIC_VARS))

const appendSymbol = (sym: string): void => {
  formula.value = `${formula.value}${sym}`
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
.truth-table {
  width: 100%;
  border-collapse: collapse;
  text-align: center;
  font-family: monospace;
}

.truth-table th,
.truth-table td {
  border: 1px solid rgba(var(--mdui-color-outline-variant), 0.5);
  padding: 6px 10px;
}
</style>
