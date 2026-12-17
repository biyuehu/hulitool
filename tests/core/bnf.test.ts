import { describe, expect, test } from 'bun:test'
import {
  BNF_PRESETS,
  compileBnfGrammar,
  decodeBnfShare,
  encodeBnfShare,
  generateRandomSentence,
  parseWithEarley,
} from '@/core/bnf'

describe('bnf', () => {
  test('compiles left-recursive arithmetic grammar and parses valid/invalid expressions', () => {
    const preset = BNF_PRESETS[0]
    const grammar = compileBnfGrammar(preset.grammar)
    expect(grammar.nonTerminals).toContain('expr')

    const ok = parseWithEarley(grammar, preset.sampleInput, 'expr')
    expect(ok.ok).toBe(true)
    expect(ok.tree).not.toBeNull()
    if (ok.tree) expect(ok.tree.label).toBe('expr')

    const bad = parseWithEarley(grammar, '(12 + )', 'expr')
    expect(bad.ok).toBe(false)
    expect(bad.error).toContain('匹配失败')
  })

  test('supports EBNF quantifiers, character classes, and nullable rules', () => {
    const grammar = compileBnfGrammar('<id> ::= [a-zA-Z_] [a-zA-Z0-9_]* ("?" | "!")?')
    expect(parseWithEarley(grammar, 'foo_1?', 'id').ok).toBe(true)
    expect(parseWithEarley(grammar, '9abc', 'id').ok).toBe(false)
  })

  test('detects undefined nonterminals and generates valid random sentences', () => {
    expect(() => compileBnfGrammar('<a> ::= <b>')).toThrow('未定义')
    for (const preset of BNF_PRESETS) {
      const grammar = compileBnfGrammar(preset.grammar)
      const sample = generateRandomSentence(grammar, preset.startSymbol)
      expect(parseWithEarley(grammar, sample, preset.startSymbol).ok).toBe(true)
    }
  })

  test('roundtrips share state encoding and rejects malformed share tokens', () => {
    const token = encodeBnfShare({ grammar: '<a> ::= "x"', startSymbol: 'a', input: 'x' })
    expect(decodeBnfShare(token)).toEqual({ grammar: '<a> ::= "x"', startSymbol: 'a', input: 'x' })
    expect(decodeBnfShare('!!!invalid!!!')).toBeNull()
  })
})
