import { describe, expect, test } from 'bun:test'
import { convertRadix, formatBigIntToRadix, parseRadixToBigInt } from '@/core/radix'

describe('radix', () => {
  test('parses and formats decimal, hex, binary, and custom base with BigInt', () => {
    const parsed = parseRadixToBigInt('0xFF_00', 16)
    expect(parsed.ok).toBe(true)
    if (parsed.ok) {
      expect(parsed.value).toBe(65280n)
      const b36 = formatBigIntToRadix(parsed.value, 36)
      expect(b36.ok).toBe(true)
      if (b36.ok) expect(b36.value).toBe('1EDC')
    }
  })

  test('handles negative numbers and converts across bases', () => {
    const res = convertRadix('-255', 10, 16, { grouped: false, uppercaseHex: true })
    expect(res.ok).toBe(true)
    if (res.ok) {
      expect(res.value.sign).toBe('-')
      expect(res.value.hex).toBe('-FF')
      expect(res.value.binary).toBe('-11111111')
    }
  })

  test('rejects invalid digits or out-of-range base', () => {
    expect(parseRadixToBigInt('128', 8).ok).toBe(false)
    expect(parseRadixToBigInt('10', 1).ok).toBe(false)
  })
})
