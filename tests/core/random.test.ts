import { describe, expect, test } from 'bun:test'
import { generateRandomString, randomColor } from '@/core/random'

describe('random', () => {
  test('generateRandomString returns exact requested length of alphanumeric chars', () => {
    const s = generateRandomString(16)
    expect(s).toMatch(/^[A-Za-z0-9]{16}$/)
  })

  test('randomColor returns valid 6-digit hex color', () => {
    expect(randomColor()).toMatch(/^#[0-9A-F]{6}$/)
  })
})
