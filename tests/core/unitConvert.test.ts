import { describe, expect, test } from 'bun:test'
import { computeBmi, convertUnitCategory } from '@/core/unitConvert'

describe('unitConvert', () => {
  test('converts length, temperature, and binary/decimal storage units accurately', () => {
    const length = convertUnitCategory('length', 'km', 1)
    expect(length.find((u) => u.id === 'm')?.value).toBe(1000)
    expect(convertUnitCategory('length', 'mm', 1).find((u) => u.id === 'um')?.formatted).toBe('1000')
    expect(convertUnitCategory('length', 'um', 1).find((u) => u.id === 'nm')?.formatted).toBe('1000')

    const temp = convertUnitCategory('temperature', 'c', 100)
    expect(temp.find((u) => u.id === 'f')?.value).toBeCloseTo(212, 5)
    expect(temp.find((u) => u.id === 'k')?.value).toBeCloseTo(373.15, 5)

    const storage = convertUnitCategory('storage', 'kib', 1)
    expect(storage.find((u) => u.id === 'b')?.value).toBe(1024)

    expect(convertUnitCategory('density', 'gcm3', 1).find((u) => u.id === 'kgm3')?.formatted).toBe('1000')
    expect(convertUnitCategory('force', 'kgf', 1).find((u) => u.id === 'n')?.value).toBeCloseTo(9.80665, 5)
    expect(convertUnitCategory('charge', 'ah', 1).find((u) => u.id === 'c')?.formatted).toBe('3600')
    expect(convertUnitCategory('resistance', 'kohm', 1).find((u) => u.id === 'ohm')?.formatted).toBe('1000')
    expect(convertUnitCategory('length', 'nm', 1).find((u) => u.id === 'ang')?.formatted).toBe('10')
    expect(convertUnitCategory('length', 'au', 1).find((u) => u.id === 'km')?.value).toBeCloseTo(149597870.7, 1)
    expect(convertUnitCategory('amount', 'mol', 1).find((u) => u.id === 'mmol')?.formatted).toBe('1000')
    expect(convertUnitCategory('time', 's', 1).find((u) => u.id === 'ns')?.formatted).toBe('1000000000')
    expect(convertUnitCategory('time', 'yr', 1).find((u) => u.id === 'd')?.formatted).toBe('365.25')
  })

  test('computes BMI and healthy weight range for CN and WHO standards', () => {
    const cn = computeBmi(175, 75, 'cn')
    expect(cn).not.toBeNull()
    if (cn) {
      expect(cn.bmi).toBe(24.5)
      expect(cn.category).toBe('超重')
    }
    const who = computeBmi(175, 75, 'who')
    expect(who).not.toBeNull()
    if (who) {
      expect(who.category).toBe('正常')
    }
    expect(computeBmi(0, 70, 'cn')).toBeNull()
  })
})
