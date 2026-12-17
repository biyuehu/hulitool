<template>
  <div class="tool-stack">
    <mdui-card class="panel-card">
      <div class="card-header">
        <strong>ADT 代数数据类型与函子结构探索</strong>
        <div class="flex-wrap-row">
          <mdui-button size="small" variant="text" icon="content_copy" :disabled="!adtAnalysis" @click="copySummary">
            复制分析摘要
          </mdui-button>
        </div>
      </div>

      <div class="flex-wrap-row preset-row">
        <mdui-chip v-for="preset in ADT_PRESETS" :key="preset.label" @click="applyAdtPreset(preset.def)">
          {{ preset.label }}
        </mdui-chip>
      </div>

      <mdui-text-field
        label="ADT 定义（Haskell / ML 风格，如 data Tree a = Leaf | Node (Tree a) a (Tree a)）"
        :value="adtInput"
        @input="adtInput = ($event.target as HTMLInputElement).value"
      ></mdui-text-field>

      <div v-if="!parsedAdt.ok" class="error-banner">{{ parsedAdt.error }}</div>

      <template v-else-if="adtAnalysis">
        <div class="flex-wrap-row meta-chips">
          <mdui-chip>类型构造子：{{ adtAnalysis.definition.name }}</mdui-chip>
          <mdui-chip :title="adtAnalysis.modernKindSignature">Kind：{{ adtAnalysis.kindSignature }}</mdui-chip>
          <mdui-chip>
            种类：{{ adtAnalysis.isRecursive ? '递归归纳类型 (μ-type)' : '非递归代数类型 (Polynomial)' }}
          </mdui-chip>
          <mdui-chip>构造器数：{{ adtAnalysis.constructors.length }}</mdui-chip>
          <mdui-chip>
            基数 |{{ adtAnalysis.definition.name }}|：{{
              adtAnalysis.cardinality.kind === 'finite' ? adtAnalysis.cardinality.count.toString() : 'ℵ₀（可数无穷）'
            }}
          </mdui-chip>
        </div>

        <div class="formula-banner">
          <span class="formula-label">类型代数多项式（Sum of Products）</span>
          <code class="formula-code"
            >{{ adtAnalysis.definition.name }} {{ adtAnalysis.definition.params.join(' ') }} ≅
            {{ adtAnalysis.algebraFormula }}</code
          >
        </div>

        <div class="sop-tree">
          <div class="sop-root">
            <span class="badge-sum">Σ Sum</span>
            <strong>{{ adtAnalysis.definition.name }}</strong>
            <span v-if="adtAnalysis.definition.params.length" class="muted-text">
              {{ adtAnalysis.definition.params.join(' ') }}
            </span>
          </div>

          <div class="con-grid">
            <div v-for="con in adtAnalysis.constructors" :key="con.name" class="con-card">
              <div class="con-head">
                <span class="con-name">{{ con.name }}</span>
                <span class="con-poly">{{ con.productFormula }}</span>
              </div>
              <div v-if="con.fields.length === 0" class="field-empty">零元构造器（单位元 1）</div>
              <div v-else class="field-list">
                <span
                  v-for="(field, idx) in con.fields"
                  :key="idx"
                  class="field-pill"
                  :class="{ 'is-rec': con.recursivePositions.includes(idx) }"
                >
                  {{ field }}
                  <small v-if="con.recursivePositions.includes(idx)">递归</small>
                </span>
              </div>
            </div>
          </div>
        </div>

        <div v-if="adtAnalysis.patternFunctor" class="sub-box">
          <div class="sub-title">模式函子 / Base Functor（F-Algebra 载体）</div>
          <code class="mono-block">{{ adtAnalysis.patternFunctor.definitionText }}</code>
          <div class="sub-hint">
            原递归类型等价于该函子的最小不动点：
            <code
              >{{ adtAnalysis.definition.name }} {{ adtAnalysis.definition.params.join(' ') }} ≅ Fix ({{
                adtAnalysis.patternFunctor.name
              }} {{ adtAnalysis.definition.params.join(' ') }})</code
            >
          </div>
        </div>

        <div v-if="adtAnalysis.variances.length > 0" class="sub-box">
          <div class="sub-title">类型参数变型（Variance）与 Functor fmap 映射</div>
          <div class="variance-list">
            <div v-for="v in adtAnalysis.variances" :key="v.param" class="variance-item">
              <div class="flex-wrap-row-center">
                <code class="param-tag">{{ v.param }}</code>
                <span class="variance-badge" :class="`v-${v.variance}`">{{ varianceLabel(v.variance) }}</span>
              </div>
              <pre v-if="v.fmapClauses" class="code-pre">{{ v.fmapClauses.join('\n') }}</pre>
              <div v-else class="sub-hint">参数出现在逆变位置（函数箭头的左侧），不构成标准协变 Functor。</div>
            </div>
          </div>
        </div>

        <div class="sub-box">
          <div class="card-header">
            <span class="sub-title" style="margin: 0;">有限实例化居住者（Inhabitants）枚举</span>
            <div v-if="adtAnalysis.definition.params.length > 0" class="flex-wrap-row-center">
              <label v-for="p in adtAnalysis.definition.params" :key="p" class="size-control">
                <span>|{{ p }}| =</span>
                <input
                  type="number"
                  min="0"
                  max="5"
                  :value="paramSizes[p] ?? 2"
                  class="size-input"
                  @input="setParamSize(p, Number(($event.target as HTMLInputElement).value))"
                >
              </label>
            </div>
          </div>

          <div v-if="adtAnalysis.inhabitants.length === 0" class="sub-hint">
            当前实例化下无构造出的居民（空类型 / 0 个居民）。
          </div>
          <div v-else class="flex-wrap-row">
            <code v-for="val in adtAnalysis.inhabitants" :key="val" class="inhabitant-chip">{{ val }}</code>
            <span v-if="adtAnalysis.inhabitantsTruncated" class="sub-hint">…（仅展示前 20 项）</span>
          </div>
        </div>
      </template>
    </mdui-card>

    <mdui-card class="panel-card">
      <div class="card-header">
        <strong>类型同构检验器（Type Isomorphism · Tarski 代数律）</strong>
        <mdui-button size="small" variant="text" icon="swap_horiz" @click="swapIsoSides">交换两侧</mdui-button>
      </div>

      <div class="flex-wrap-row preset-row">
        <mdui-chip
          v-for="preset in ISO_PRESETS"
          :key="preset.label"
          @click="
            isoLeft = preset.left;
            isoRight = preset.right;
          "
        >
          {{ preset.label }}
        </mdui-chip>
      </div>

      <div class="iso-inputs">
        <mdui-text-field
          label="类型表达式 A（支持 0, 1, (), a + b, a * b, a -> b, Maybe, Either, Bool）"
          :value="isoLeft"
          @input="isoLeft = ($event.target as HTMLInputElement).value"
        ></mdui-text-field>
        <mdui-text-field
          label="类型表达式 B"
          :value="isoRight"
          @input="isoRight = ($event.target as HTMLInputElement).value"
        ></mdui-text-field>
      </div>

      <div v-if="!isoResult.ok" class="error-banner">{{ isoResult.error }}</div>

      <template v-else>
        <div class="iso-verdict" :class="isoResult.data.isomorphic ? 'is-yes' : 'is-no'">
          <strong>{{ isoResult.data.isomorphic ? '同构成立：A ≅ B' : '不同构：A ≇ B' }}</strong>
          <div class="norm-compare">
            <span>A 规范型：<code>{{ isoResult.data.leftNormalized }}</code></span>
            <span>B 规范型：<code>{{ isoResult.data.rightNormalized }}</code></span>
          </div>
        </div>

        <div v-if="isoResult.data.appliedLaws.length > 0" class="sub-box">
          <div class="sub-title">归约过程触发的代数律</div>
          <div class="flex-wrap-row">
            <mdui-chip v-for="law in isoResult.data.appliedLaws" :key="law">{{ law }}</mdui-chip>
          </div>
        </div>

        <div class="witness-grid">
          <div class="sub-box">
            <div class="sub-title">前向映射 to :: A → B</div>
            <pre class="code-pre">{{ isoResult.data.witnessTo }}</pre>
          </div>
          <div class="sub-box">
            <div class="sub-title">逆向映射 from :: B → A</div>
            <pre class="code-pre">{{ isoResult.data.witnessFrom }}</pre>
          </div>
        </div>
      </template>
    </mdui-card>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import {
  analyzeAdt,
  checkTypeIsomorphism,
  parseAdtDefinition,
  parseTypeExpr,
  type Variance,
} from '@/core/typeStructure'
import { copyContent } from '@/utils/browser'

const ADT_PRESETS = [
  { label: 'Maybe a', def: 'data Maybe a = Nothing | Just a' },
  { label: 'Either a b', def: 'data Either a b = Left a | Right b' },
  { label: 'List a', def: 'data List a = Nil | Cons a (List a)' },
  { label: 'Tree a', def: 'data Tree a = Leaf | Node (Tree a) a (Tree a)' },
  { label: 'Nat', def: 'data Nat = Zero | Succ Nat' },
  { label: 'Expr', def: 'data Expr = Lit Int | Add Expr Expr | Neg Expr' },
  { label: 'Predicate a', def: 'data Predicate a = Predicate (a -> Bool)' },
  { label: 'Endo a', def: 'data Endo a = Endo (a -> a)' },
]

const ISO_PRESETS = [
  { label: '柯里化 (a * b) -> c ≅ a -> b -> c', left: '(a * b) -> c', right: 'a -> (b -> c)' },
  { label: '分配律 a * (b + c) ≅ a * b + a * c', left: 'a * (b + c)', right: 'a * b + a * c' },
  { label: '指数和 (a + b) -> c ≅ (a -> c) * (b -> c)', left: '(a + b) -> c', right: '(a -> c) * (b -> c)' },
  { label: '指数积 a -> (b * c) ≅ (a -> b) * (a -> c)', left: 'a -> (b * c)', right: '(a -> b) * (a -> c)' },
  { label: 'Maybe a ≅ Either () a', left: 'Maybe a', right: 'Either () a' },
  { label: 'Bool -> a ≅ (a, a)', left: 'Bool -> a', right: '(a, a)' },
  { label: '反例 a + b ≇ a * b', left: 'a + b', right: 'a * b' },
]

const adtInput = ref('data Tree a = Leaf | Node (Tree a) a (Tree a)')
const paramSizes = reactive<Record<string, number>>({ a: 2, b: 2 })

const parsedAdt = computed(() => parseAdtDefinition(adtInput.value))
const adtAnalysis = computed(() => {
  if (!parsedAdt.value.ok) return null
  return analyzeAdt(parsedAdt.value.def, { paramSizes, maxInhabitants: 20 })
})

const applyAdtPreset = (def: string): void => {
  adtInput.value = def
}

const setParamSize = (param: string, raw: number): void => {
  const clamped = Number.isFinite(raw) ? Math.max(0, Math.min(5, Math.floor(raw))) : 2
  paramSizes[param] = clamped
}

const varianceLabel = (v: Variance): string => {
  if (v === 'covariant') return '协变 Covariant (+)'
  if (v === 'contravariant') return '逆变 Contravariant (-)'
  if (v === 'invariant') return '不变 Invariant (±)'
  return '幽灵 Phantom (0)'
}

const copySummary = (): void => {
  if (!adtAnalysis.value) return
  const a = adtAnalysis.value
  const lines = [
    `${a.definition.name} ${a.definition.params.join(' ')} ≅ ${a.algebraFormula}`,
    ...(a.patternFunctor ? [`Base Functor: ${a.patternFunctor.definitionText}`] : []),
    ...a.variances.flatMap((v) => v.fmapClauses ?? []),
  ]
  copyContent(lines.join('\n'))
}

const isoLeft = ref('(a * b) -> c')
const isoRight = ref('a -> (b -> c)')

const swapIsoSides = (): void => {
  const tmp = isoLeft.value
  isoLeft.value = isoRight.value
  isoRight.value = tmp
}

const isoResult = computed(() => {
  const l = parseTypeExpr(isoLeft.value)
  if (!l.ok) return { ok: false as const, error: `左侧类型错误：${l.error}` }
  const r = parseTypeExpr(isoRight.value)
  if (!r.ok) return { ok: false as const, error: `右侧类型错误：${r.error}` }
  return { ok: true as const, data: checkTypeIsomorphism(l.node, r.node) }
})
</script>

<style scoped>
.tool-stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.preset-row {
  margin-bottom: 12px;
}

.meta-chips {
  margin-top: 12px;
}

.error-banner {
  margin-top: 10px;
  padding: 10px 12px;
  border-radius: 8px;
  color: rgb(var(--mdui-color-error));
  background: rgba(var(--mdui-color-error-container), 0.45);
  font-size: 0.9rem;
}

.formula-banner {
  margin-top: 12px;
  padding: 12px 14px;
  border-radius: 8px;
  border: 1px solid rgba(var(--mdui-color-primary), 0.35);
  background: rgba(var(--mdui-color-primary-container), 0.32);
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.formula-label {
  font-size: 0.8rem;
  color: rgb(var(--mdui-color-on-surface-variant));
}

.formula-code {
  font-family: monospace;
  font-size: 1.02rem;
  font-weight: 700;
  color: rgb(var(--mdui-color-primary));
}

.sop-tree {
  margin-top: 14px;
  padding: 14px;
  border-radius: 8px;
  border: 1px solid rgba(var(--mdui-color-outline-variant), 0.55);
  background: rgba(var(--mdui-color-surface-container-low), 0.5);
}

.sop-root {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.badge-sum {
  font-family: monospace;
  font-size: 0.78rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 6px;
  background: rgba(var(--mdui-color-primary), 0.16);
  color: rgb(var(--mdui-color-primary));
}

.muted-text {
  font-family: monospace;
  color: rgb(var(--mdui-color-on-surface-variant));
}

.con-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 10px;
}

.con-card {
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid rgba(var(--mdui-color-outline-variant), 0.5);
  background: rgb(var(--mdui-color-surface));
}

.con-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}

.con-name {
  font-family: monospace;
  font-weight: 700;
}

.con-poly {
  font-family: monospace;
  font-size: 0.82rem;
  color: rgb(var(--mdui-color-primary));
}

.field-empty {
  font-size: 0.82rem;
  color: rgb(var(--mdui-color-on-surface-variant));
}

.field-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.field-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-family: monospace;
  font-size: 0.82rem;
  padding: 3px 8px;
  border-radius: 6px;
  background: rgba(var(--mdui-color-surface-container), 0.85);
}

.field-pill.is-rec {
  border: 1px solid rgba(var(--mdui-color-tertiary), 0.6);
  color: rgb(var(--mdui-color-tertiary));
}

.sub-box {
  margin-top: 14px;
  padding: 12px 14px;
  border-radius: 8px;
  border: 1px solid rgba(var(--mdui-color-outline-variant), 0.45);
}

.sub-title {
  font-weight: 600;
  font-size: 0.92rem;
  margin-bottom: 8px;
}

.sub-hint {
  margin-top: 6px;
  font-size: 0.84rem;
  color: rgb(var(--mdui-color-on-surface-variant));
}

.mono-block {
  display: block;
  font-family: monospace;
  font-size: 0.9rem;
  padding: 8px 10px;
  border-radius: 6px;
  background: rgba(var(--mdui-color-surface-container), 0.72);
}

.variance-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.variance-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.param-tag {
  font-family: monospace;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 6px;
  background: rgba(var(--mdui-color-surface-container), 0.9);
}

.variance-badge {
  font-size: 0.8rem;
  font-weight: 600;
  padding: 2px 9px;
  border-radius: 999px;
}

.v-covariant {
  color: #1b6b52;
  background: color-mix(in srgb, #88c9b3 35%, transparent);
}

.v-contravariant {
  color: #8a4b08;
  background: color-mix(in srgb, #f2b872 35%, transparent);
}

.v-invariant {
  color: rgb(var(--mdui-color-error));
  background: rgba(var(--mdui-color-error-container), 0.5);
}

.v-phantom {
  color: rgb(var(--mdui-color-on-surface-variant));
  background: rgba(var(--mdui-color-surface-container), 0.9);
}

.code-pre {
  margin: 0;
  padding: 8px 10px;
  border-radius: 6px;
  font-family: monospace;
  font-size: 0.84rem;
  white-space: pre-wrap;
  background: rgba(var(--mdui-color-surface-container), 0.72);
}

.size-control {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: monospace;
  font-size: 0.86rem;
}

.size-input {
  width: 48px;
  padding: 3px 6px;
  border-radius: 6px;
  border: 1px solid rgba(var(--mdui-color-outline-variant), 0.7);
  background: transparent;
  color: inherit;
}

.inhabitant-chip {
  font-family: monospace;
  font-size: 0.82rem;
  padding: 4px 8px;
  border-radius: 6px;
  background: rgba(var(--mdui-color-surface-container), 0.85);
}

.iso-inputs,
.witness-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 12px;
}

.iso-verdict {
  margin-top: 12px;
  padding: 12px 14px;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.iso-verdict.is-yes {
  border: 1px solid color-mix(in srgb, #2e8b57 50%, transparent);
  background: color-mix(in srgb, #2e8b57 12%, transparent);
}

.iso-verdict.is-no {
  border: 1px solid rgba(var(--mdui-color-error), 0.45);
  background: rgba(var(--mdui-color-error-container), 0.35);
}

.norm-compare {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  font-size: 0.88rem;
}
</style>
