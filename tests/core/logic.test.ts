import { describe, expect, test } from 'bun:test'
import { analyzeFormula, compareFormulas, evaluateLogic, MAX_LOGIC_VARS, parseLogicFormula } from '@/core/logic'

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
})
