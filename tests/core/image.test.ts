import { describe, expect, test } from 'bun:test'
import { computeAspectCropRect, computeScaledHeight, computeScaledWidth, formatBytes } from '@/core/image'

describe('image', () => {
  test('computeAspectCropRect crops wide image horizontally for 1:1', () => {
    expect(computeAspectCropRect(1600, 900, 1, 1)).toEqual({ sx: 350, sy: 0, sw: 900, sh: 900 })
  })

  test('computeAspectCropRect returns full rect when ratio is zero', () => {
    expect(computeAspectCropRect(800, 600, 0, 0)).toEqual({ sx: 0, sy: 0, sw: 800, sh: 600 })
  })

  test('computeScaledHeight and computeScaledWidth preserve aspect ratio', () => {
    expect(computeScaledHeight(1920, 1080, 960)).toBe(540)
    expect(computeScaledWidth(1920, 1080, 540)).toBe(960)
  })

  test('formatBytes formats B, KB, and MB units', () => {
    expect(formatBytes(512)).toBe('512 B')
    expect(formatBytes(2048)).toBe('2.0 KB')
    expect(formatBytes(1024 * 1024 * 1.5)).toBe('1.50 MB')
  })
})
