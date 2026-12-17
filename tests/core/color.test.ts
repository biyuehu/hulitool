import { describe, expect, test } from 'bun:test'
import {
  contrastRatio,
  extractDominantColors,
  generatePalettes,
  hexToRgb,
  hslToRgb,
  rgbToHex,
  rgbToHsl,
} from '@/core/color'

describe('color', () => {
  test('hexToRgb and rgbToHex roundtrip valid hex colors', () => {
    expect(hexToRgb('#00bcd4')).toEqual({ r: 0, g: 188, b: 212 })
    expect(rgbToHex(0, 188, 212)).toBe('#00bcd4')
    expect(hexToRgb('invalid')).toBeNull()
  })

  test('rgbToHsl and hslToRgb roundtrip primary and neutral colors', () => {
    const hsl = rgbToHsl(255, 0, 0)
    expect(hsl).toEqual({ h: 0, s: 100, l: 50 })
    expect(hslToRgb(hsl.h, hsl.s, hsl.l)).toEqual({ r: 255, g: 0, b: 0 })
    expect(rgbToHsl(128, 128, 128)).toEqual({ h: 0, s: 0, l: 50 })
  })

  test('contrastRatio returns 21 for black against white', () => {
    expect(contrastRatio({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 })).toBe(21)
  })

  test('generatePalettes produces valid complement, analogous, and triad hex colors', () => {
    const p = generatePalettes(255, 0, 0)
    expect(p.complement).toBe('#00ffff')
    expect(p.analogous).toHaveLength(3)
    expect(p.triad).toHaveLength(3)
  })

  test('extractDominantColors quantifies dominant colors sorted by pixel ratio', () => {
    const pixels: number[] = []
    for (let i = 0; i < 60; i++) pixels.push(255, 0, 0, 255)
    for (let i = 0; i < 30; i++) pixels.push(0, 128, 255, 255)
    for (let i = 0; i < 10; i++) pixels.push(0, 0, 0, 0)
    const palette = extractDominantColors(new Uint8ClampedArray(pixels), 4)
    expect(palette.length).toBeGreaterThanOrEqual(2)
    expect(palette[0].hex).toBe('#ff0000')
    expect(palette[0].ratio).toBeCloseTo(0.667, 2)
    expect(palette[1].hex).toBe('#0080ff')
  })
})
