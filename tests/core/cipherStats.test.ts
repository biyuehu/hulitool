import { describe, expect, test } from 'bun:test'
import {
  analyzeTextStats,
  caesarShift,
  decodeBraille,
  decodeMorse,
  encodeBraille,
  encodeMorse,
} from '@/core/cipherStats'

describe('cipherStats', () => {
  test('encodeMorse and decodeMorse roundtrip words', () => {
    const morse = encodeMorse('SOS ROMI')
    expect(morse).toBe('... --- ... / .-. --- -- ..')
    expect(decodeMorse(morse)).toBe('SOS ROMI')
  })

  test('encodeBraille and decodeBraille roundtrip lowercase text', () => {
    const b = encodeBraille('romi')
    expect(decodeBraille(b)).toBe('romi')
  })

  test('caesarShift handles alpha and ascii modes', () => {
    expect(caesarShift('Hello, Z!', 13, 'alpha')).toBe('Uryyb, M!')
    expect(caesarShift(caesarShift('Hello 123!', 5, 'ascii'), -5, 'ascii')).toBe('Hello 123!')
  })

  test('analyzeTextStats counts CJK, Latin words, bytes, and top frequencies', () => {
    const stats = analyzeTextStats('你好hello你好')
    expect(stats.cjkChars).toBe(4)
    expect(stats.latinWords).toBe(1)
    expect(stats.topTokens[0]).toEqual({ token: '你', count: 2 })
  })
})
