import { describe, expect, test } from 'bun:test'
import { analyzeAdt, checkTypeIsomorphism, parseAdtDefinition, parseTypeExpr } from '@/core/typeStructure'

describe('typeStructure', () => {
  test('parses and analyzes Maybe a as sum-of-products 1 + a with covariant functor mapping', () => {
    const parsed = parseAdtDefinition('data Maybe a = Nothing | Just a')
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return

    const analysis = analyzeAdt(parsed.def, { paramSizes: { a: 2 } })
    expect(analysis.kindSignature).toBe('* -> *')
    expect(analysis.modernKindSignature).toBe('Type -> Type')
    expect(analysis.isRecursive).toBe(false)
    expect(analysis.algebraFormula).toBe('1 + a')
    expect(analysis.cardinality).toEqual({ kind: 'finite', count: 3n })
    expect(analysis.inhabitants).toEqual(['Nothing', 'Just a0', 'Just a1'])
    expect(analysis.variances[0]?.variance).toBe('covariant')
    expect(analysis.variances[0]?.fmapClauses).toEqual(['fmap f Nothing = Nothing', 'fmap f (Just x0) = Just (f x0)'])
  })

  test('analyzes recursive List a with fixed-point polynomial, base functor, and finite inhabitant prefix', () => {
    const parsed = parseAdtDefinition('data List a = Nil | Cons a (List a)')
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return

    const analysis = analyzeAdt(parsed.def, { paramSizes: { a: 2 }, maxInhabitants: 7 })
    expect(analysis.isRecursive).toBe(true)
    expect(analysis.algebraFormula).toBe('μx. 1 + a × x')
    expect(analysis.patternFunctor?.definitionText).toBe('data ListF a x = NilF | ConsF a x')
    expect(analysis.cardinality).toEqual({ kind: 'countable_infinite' })
    expect(analysis.inhabitants).toEqual([
      'Nil',
      'Cons a0 Nil',
      'Cons a1 Nil',
      'Cons a0 (Cons a0 Nil)',
      'Cons a0 (Cons a1 Nil)',
      'Cons a1 (Cons a0 Nil)',
      'Cons a1 (Cons a1 Nil)',
    ])
  })

  test('detects contravariant and invariant parameters across function arrows', () => {
    const pred = parseAdtDefinition('data Predicate a = Predicate (a -> Bool)')
    expect(pred.ok).toBe(true)
    if (!pred.ok) return
    expect(analyzeAdt(pred.def).variances[0]?.variance).toBe('contravariant')

    const endo = parseAdtDefinition('data Endo a = Endo (a -> a)')
    expect(endo.ok).toBe(true)
    if (!endo.ok) return
    expect(analyzeAdt(endo.def).variances[0]?.variance).toBe('invariant')
  })

  test('verifies classic type isomorphisms via Tarski high school algebra', () => {
    const cases: Array<[string, string, boolean]> = [
      ['(a * b) -> c', 'a -> (b -> c)', true],
      ['a * (b + c)', 'a * b + a * c', true],
      ['(a + b) -> c', '(a -> c) * (b -> c)', true],
      ['a -> (b * c)', '(a -> b) * (a -> c)', true],
      ['Maybe a', 'Either () a', true],
      ['Bool -> a', '(a, a)', true],
      ['a + b', 'a * b', false],
    ]

    for (const [lhsStr, rhsStr, expected] of cases) {
      const lhs = parseTypeExpr(lhsStr)
      const rhs = parseTypeExpr(rhsStr)
      expect(lhs.ok && rhs.ok).toBe(true)
      if (!lhs.ok || !rhs.ok) continue
      const res = checkTypeIsomorphism(lhs.node, rhs.node)
      expect(res.isomorphic).toBe(expected)
    }
  })
})
