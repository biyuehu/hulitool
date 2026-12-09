import { describe, expect, test } from 'bun:test'
import { diffLines, summarizeDiff } from '@/core/diff'

describe('diff', () => {
  test('diffLines detects equal, removed, and added lines', () => {
    const lines = diffLines('a\nb\nc', 'a\nx\nc\nd', false)
    expect(summarizeDiff(lines)).toEqual({ added: 2, removed: 1, unchanged: 2 })
  })

  test('diffLines ignores leading/trailing whitespace when ignoreWhitespace is true', () => {
    const lines = diffLines('  hello  ', 'hello', true)
    expect(summarizeDiff(lines)).toEqual({ added: 0, removed: 0, unchanged: 1 })
  })
})
