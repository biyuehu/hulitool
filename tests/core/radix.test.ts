import { describe, expect, test } from 'bun:test'
import {
  computeBitRepresentations,
  convertRadix,
  formatBigIntToRadix,
  parseRadixToBigInt,
  resolveAutoBitWidth,
} from '@/core/radix'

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

  test('computes sign-magnitude, ones complement, and twos complement', () => {
    const pos = computeBitRepresentations(5n, 8, false)
    expect(pos.signMagnitude).toEqual({ ok: true, value: '00000101' })
    expect(pos.onesComplement).toEqual({ ok: true, value: '00000101' })
    expect(pos.twosComplement).toEqual({ ok: true, value: '00000101' })

    const neg = computeBitRepresentations(-5n, 8, true)
    expect(neg.signMagnitude).toEqual({ ok: true, value: '1000 0101' })
    expect(neg.onesComplement).toEqual({ ok: true, value: '1111 1010' })
    expect(neg.twosComplement).toEqual({ ok: true, value: '1111 1011' })

    const min8 = computeBitRepresentations(-128n, 8, false)
    expect(min8.signMagnitude.ok).toBe(false)
    expect(min8.onesComplement.ok).toBe(false)
    expect(min8.twosComplement).toEqual({ ok: true, value: '10000000' })

    expect(resolveAutoBitWidth(255n)).toBe(16)
    expect(resolveAutoBitWidth(-128n)).toBe(8)
  })
})
