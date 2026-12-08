import { describe, expect, test } from 'bun:test'
import { formatTimestamp, parseTimestamp } from '@/core/time'

describe('time', () => {
  test('formatTimestamp formats 10-digit seconds and 13-digit milliseconds identically', () => {
    const sec = '1700000000'
    const ms = '1700000000000'
    expect(formatTimestamp(sec)).toBe(formatTimestamp(ms))
  })

  test('parseTimestamp converts formatted local time back to seconds', () => {
    const sec = '1700000000'
    const formatted = formatTimestamp(sec)
    expect(parseTimestamp(formatted)).toBe(sec)
  })
})
