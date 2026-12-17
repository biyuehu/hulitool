import { describe, expect, test } from 'bun:test'
import { diffDates, getConstellation, inspectCalendarDate } from '@/core/calendarZodiac'

describe('calendarZodiac', () => {
  test('computes constellation boundaries accurately', () => {
    expect(getConstellation(1, 19).name).toBe('摩羯座')
    expect(getConstellation(1, 20).name).toBe('水瓶座')
    expect(getConstellation(12, 17).name).toBe('射手座')
  })

  test('computes lunar year GanZhi, zodiac, day GanZhi, and Nayin across Spring Festival', () => {
    const before = inspectCalendarDate('2026-02-16')
    const after = inspectCalendarDate('2026-02-17')
    expect(before).not.toBeNull()
    expect(after).not.toBeNull()
    if (before && after) {
      expect(before.yearGanZhi).toBe('乙巳')
      expect(before.zodiac).toBe('蛇')
      expect(after.yearGanZhi).toBe('丙午')
      expect(after.zodiac).toBe('马')
      expect(after.nayin).toBe('天河水')
    }
    expect(inspectCalendarDate('2026-02-30')).toBeNull()
  })

  test('calculates exact date differences, YMD breakdown, and workdays', () => {
    const diff = diffDates('2026-01-01', '2026-01-08')
    expect(diff).not.toBeNull()
    if (diff) {
      expect(diff.totalDays).toBe(7)
      expect(diff.weeks).toBe(1)
      expect(diff.remDays).toBe(0)
      expect(diff.workdays).toBe(5)
      expect(diff.weekendDays).toBe(2)
    }
    const rev = diffDates('2026-03-01', '2025-01-01')
    expect(rev).not.toBeNull()
    if (rev) {
      expect(rev.direction).toBe('backward')
      expect(rev.years).toBe(1)
      expect(rev.months).toBe(2)
    }
  })
})
