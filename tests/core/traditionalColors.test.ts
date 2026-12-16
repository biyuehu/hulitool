import { describe, expect, test } from 'bun:test'
import {
  CN_TRADITIONAL_COLORS,
  filterTraditionalColors,
  isLightRgb,
  JP_TRADITIONAL_COLORS,
} from '@/core/traditionalColors'

describe('traditionalColors', () => {
  test('loads Chinese and Japanese traditional color datasets', () => {
    expect(CN_TRADITIONAL_COLORS.length).toBe(977)
    expect(JP_TRADITIONAL_COLORS.length).toBe(250)
    expect(CN_TRADITIONAL_COLORS[0].hex).toMatch(/^#[0-9A-F]{6}$/)
    expect(JP_TRADITIONAL_COLORS[0].hex).toMatch(/^#[0-9A-F]{6}$/)
  })

  test('filters by series and query across name, reading, and hex', () => {
    const reds = filterTraditionalColors(CN_TRADITIONAL_COLORS, 'red', '')
    expect(reds.length).toBeGreaterThan(0)
    expect(reds.every((item) => item.series === 'red')).toBe(true)

    const matched = filterTraditionalColors(JP_TRADITIONAL_COLORS, 'all', 'nadeshiko')
    expect(matched.length).toBe(1)
    expect(matched[0].name).toBe('撫子')
  })

  test('computes luminance polarity for light and dark colors', () => {
    expect(isLightRgb([255, 255, 255])).toBe(true)
    expect(isLightRgb([20, 20, 24])).toBe(false)
  })
})
