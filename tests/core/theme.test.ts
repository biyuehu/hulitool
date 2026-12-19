import { describe, expect, test } from 'bun:test'
import { DEFAULT_THEME_PALETTE, resolveBackgroundUrl, resolveThemePalette, THEME_PALETTES } from '@/core/theme'

describe('theme', () => {
  test('defaults to Romi and exposes both palettes with theme backgrounds', () => {
    expect(DEFAULT_THEME_PALETTE).toBe('romi')
    expect(THEME_PALETTES.map((p) => p.id)).toEqual(['romi', 'sena'])
    expect(THEME_PALETTES[0]?.background).toBe('/images/romi-background.png')
    expect(THEME_PALETTES[1]?.background).toBe('/images/sena-background.png')
    expect(THEME_PALETTES[1]?.accent).toBe('#e8ac96')
  })

  test('resolves known palette ids and falls back to default for unknown values', () => {
    expect(resolveThemePalette('sena').name).toBe('姬野星奏 - Himeno Sena')
    expect(resolveThemePalette('romi').name).toBe('有村ロミ - Arimura Romi')
    expect(resolveThemePalette('unknown').id).toBe('romi')
    expect(resolveThemePalette().id).toBe('romi')
  })

  test('uses custom background URL when provided and palette background otherwise', () => {
    expect(resolveBackgroundUrl('', 'romi')).toBe('/images/romi-background.png')
    expect(resolveBackgroundUrl('   ', 'sena')).toBe('/images/sena-background.png')
    expect(resolveBackgroundUrl(' https://example.com/bg.png ', 'sena')).toBe('https://example.com/bg.png')
  })
})
