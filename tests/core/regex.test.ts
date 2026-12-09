import { describe, expect, test } from 'bun:test'
import { evaluateRegex } from '@/core/regex'

describe('regex', () => {
  test('evaluateRegex returns segments, capture groups, and replacement', () => {
    const res = evaluateRegex('(\\w+)=(\\d+)', 'g', 'a=1 b=22', '$1:$2', 500)
    if (!res.ok) throw new Error('expected valid regex')
    expect(res.matches).toHaveLength(2)
    expect(res.matches[0]).toEqual({ index: 0, text: 'a=1', groups: ['a', '1'] })
    expect(res.replaced).toBe('a:1 b:22')
    expect(res.segments.filter((s) => s.matched).map((s) => s.text)).toEqual(['a=1', 'b=22'])
  })

  test('evaluateRegex handles zero-width matches without infinite loop', () => {
    const res = evaluateRegex('^|$', 'gm', 'a\nb', '|', 500)
    if (!res.ok) throw new Error('expected valid regex')
    expect(res.matches.length).toBeGreaterThan(0)
    expect(res.truncated).toBe(false)
  })

  test('evaluateRegex truncates when matches exceed maxMatches', () => {
    const res = evaluateRegex('a', 'g', 'aaaaaaaaaa', 'b', 3)
    if (!res.ok) throw new Error('expected valid regex')
    expect(res.matches).toHaveLength(3)
    expect(res.truncated).toBe(true)
  })

  test('evaluateRegex returns error on invalid pattern', () => {
    const res = evaluateRegex('[unclosed', 'g', 'abc', '', 500)
    expect(res.ok).toBe(false)
  })
})
