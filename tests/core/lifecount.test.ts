import { describe, expect, test } from 'bun:test'
import { countLifeBlock, countLifeDate } from '@/core/lifecount'

describe('lifecount', () => {
  test('countLifeDate computes integer past and remaining years', () => {
    const birth = new Date(2000, 0, 1)
    const now = new Date(2020, 0, 1)
    const stats = countLifeDate(birth, now)
    expect(stats.past.year).toBe(20)
    expect(stats.have.year).toBe(60)
    expect(Number.isInteger(stats.past.second)).toBe(true)
    expect(Number.isInteger(stats.have.second)).toBe(true)
  })

  test('countLifeBlock caps total blocks at 400 and clamps past >= 0 for future dates', () => {
    const now = new Date(2026, 0, 1)
    const birth = new Date(2026, 0, 1)
    const future = new Date(2030, 0, 1)
    expect(countLifeBlock(birth, now).blockArr.length).toBeLessThanOrEqual(400)
    expect(countLifeBlock(future, now).length.past).toBe(0)
  })
})
