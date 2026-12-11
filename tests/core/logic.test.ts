import { describe, expect, test } from 'bun:test'
import {
  analyzeFormula,
  compareFormulas,
  evaluateLogic,
  MAX_LOGIC_VARS,
  normalizeAsciiLogicInput,
  parseLogicFormula,
} from '@/core/logic'

describe('logic', () => {
  test('respects operator precedence and right-associative implication', () => {
    const parsed = parseLogicFormula('!P & Q | R -> S <-> U')
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return
    expect(evaluateLogic(parsed.expr, { P: true, Q: true, R: false, S: false, U: false })).toBe(false)

    const impChain = parseLogicFormula('P -> Q -> R')
    expect(impChain.ok).toBe(true)
    if (!impChain.ok) return
    // P=false, Q=true, R=false => false -> (true -> false) => false -> false => true
    expect(evaluateLogic(impChain.expr, { P: false, Q: true, R: false })).toBe(true)
  })

  test('classifies tautology, contradiction, and contingent formulas', () => {
    const taut = analyzeFormula('P | !P', MAX_LOGIC_VARS)
    expect(taut.ok).toBe(true)
    if (taut.ok) {
      expect(taut.analysis.kind).toBe('tautology')
      expect(taut.analysis.satisfiable).toBe(true)
    }

    const contra = analyzeFormula('P ∧ ¬P', MAX_LOGIC_VARS)
    expect(contra.ok).toBe(true)
    if (contra.ok) {
      expect(contra.analysis.kind).toBe('contradiction')
      expect(contra.analysis.satisfiable).toBe(false)
      expect(contra.analysis.pdnf).toBe('⊥')
    }

    const cont = analyzeFormula('P ^ Q', MAX_LOGIC_VARS)
    expect(cont.ok).toBe(true)
    if (cont.ok) {
      expect(cont.analysis.kind).toBe('contingent')
      expect(cont.analysis.satisfiable).toBe(true)
    }
  })

  test('constructs principal DNF and principal CNF from truth table', () => {
    const res = analyzeFormula('P -> Q', MAX_LOGIC_VARS)
    expect(res.ok).toBe(true)
    if (!res.ok) return
    expect(res.analysis.variables).toEqual(['P', 'Q'])
    expect(res.analysis.rows.map((r) => r.result)).toEqual([true, true, false, true])
    expect(res.analysis.pdnf).toBe('(¬P ∧ ¬Q) ∨ (¬P ∧ Q) ∨ (P ∧ Q)')
    expect(res.analysis.pcnf).toBe('(¬P ∨ Q)')
  })

  test('checks logical equivalence and entailment with counterexamples', () => {
    const deMorgan = compareFormulas('!(P & Q)', '!P | !Q', MAX_LOGIC_VARS)
    expect(deMorgan.ok).toBe(true)
    if (deMorgan.ok) {
      expect(deMorgan.comparison.equivalent).toBe(true)
      expect(deMorgan.comparison.entails).toBe(true)
      expect(deMorgan.comparison.equivalenceCounterexample).toBe(void 0)
    }

    const nonEntail = compareFormulas('P | Q', 'P & Q', MAX_LOGIC_VARS)
    expect(nonEntail.ok).toBe(true)
    if (nonEntail.ok) {
      expect(nonEntail.comparison.equivalent).toBe(false)
      expect(nonEntail.comparison.entails).toBe(false)
      expect(nonEntail.comparison.reverseEntails).toBe(true)
      expect(nonEntail.comparison.entailmentCounterexample).toEqual({ P: false, Q: true })
    }
  })

  test('rejects formulas exceeding variable cap or containing syntax errors', () => {
    const tooMany = analyzeFormula('X1 & X2 & X3 & X4 & X5 & X6 & X7 & X8 & X9', MAX_LOGIC_VARS)
    expect(tooMany.ok).toBe(false)

    expect(parseLogicFormula('').ok).toBe(false)
    expect(parseLogicFormula('(P & Q').ok).toBe(false)
    expect(parseLogicFormula('P & & Q').ok).toBe(false)
    expect(parseLogicFormula('P $ Q').ok).toBe(false)
  })

  test('supports extended operators and ⊤/⊥ constants', () => {
    const nandRes = compareFormulas('P ↑ (Q ↑ Q)', 'P → Q', MAX_LOGIC_VARS)
    expect(nandRes.ok).toBe(true)
    if (nandRes.ok) expect(nandRes.comparison.equivalent).toBe(true)

    const norRes = compareFormulas('(P ↓ P) ↓ (Q ↓ Q)', 'P ∧ Q', MAX_LOGIC_VARS)
    expect(norRes.ok).toBe(true)
    if (norRes.ok) expect(norRes.comparison.equivalent).toBe(true)

    const xnorRes = compareFormulas('P ⊙ Q', 'P ↔ Q', MAX_LOGIC_VARS)
    expect(xnorRes.ok).toBe(true)
    if (xnorRes.ok) expect(xnorRes.comparison.equivalent).toBe(true)

    const revImpRes = compareFormulas('P ← Q', 'Q → P', MAX_LOGIC_VARS)
    expect(revImpRes.ok).toBe(true)
    if (revImpRes.ok) expect(revImpRes.comparison.equivalent).toBe(true)

    const nimpRes = compareFormulas('P ↛ Q', '¬(P → Q)', MAX_LOGIC_VARS)
    expect(nimpRes.ok).toBe(true)
    if (nimpRes.ok) expect(nimpRes.comparison.equivalent).toBe(true)

    const constFormula = analyzeFormula('(P → ⊥) ↔ (¬P ∧ ⊤)', MAX_LOGIC_VARS)
    expect(constFormula.ok).toBe(true)
    if (constFormula.ok) expect(constFormula.analysis.kind).toBe('tautology')
  })

  test('normalizes ASCII operators and constants while respecting token boundaries', () => {
    expect(normalizeAsciiLogicInput('!P & Q | R -> S <-> U').text).toBe('¬P ∧ Q ∨ R → S ↔ U')
    expect(normalizeAsciiLogicInput('1 ^ 0').text).toBe('⊤ ⊕ ⊥')
    // Preserves digits inside variable names like P0, x1
    expect(normalizeAsciiLogicInput('P0 & x1 -> 1').text).toBe('P0 ∧ x1 → ⊤')
    // Incremental typing transitions: "!" -> "¬", then typing "&" becomes "↑"
    expect(normalizeAsciiLogicInput('P ¬& Q').text).toBe('P ↑ Q')
    // Incremental typing transitions: "<-" -> "←", then typing ">" becomes "↔"
    expect(normalizeAsciiLogicInput('P ←> Q').text).toBe('P ↔ Q')
  })
})
