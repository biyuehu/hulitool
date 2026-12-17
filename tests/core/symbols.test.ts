import { describe, expect, test } from 'bun:test'
import { filterSymbols, SYMBOL_CATEGORIES } from '@/core/symbols'

describe('symbols', () => {
  test('contains non-empty categories and valid Unicode code points', () => {
    expect(SYMBOL_CATEGORIES.length).toBeGreaterThan(0)
    const all = filterSymbols('', 'ALL')
    expect(all.length).toBeGreaterThan(50)
    for (const item of all) {
      expect(item.char.length).toBeGreaterThan(0)
      expect(item.code).toMatch(/^U\+[0-9A-F]{4,6}$/)
    }
  })

  test('filters by category and keyword or code point', () => {
    const lambdaHits = filterSymbols('lambda', 'math')
    expect(lambdaHits.some((i) => i.char === 'λ')).toBe(true)

    const arrowOnly = filterSymbols('', 'arrows')
    expect(arrowOnly.every((i) => i.char !== 'λ')).toBe(true)
  })

  test('has no duplicate characters and includes expanded symbols and tags', () => {
    const all = filterSymbols('', 'ALL')
    const chars = all.map((i) => i.char)
    expect(new Set(chars).size).toBe(chars.length)
    for (const expected of ['⁰', '₁', '㎡', '❶', '㈠', '✿', '⇄', '½', '∠', '｜']) expect(chars).toContain(expected)
    expect(filterSymbols('化学式', 'scripts').some((i) => i.char === '₂')).toBe(true)
  })
})
