import { describe, expect, test } from 'bun:test'
import { batchConvertTimestamps, formatTimestamp, inspectTimestamp, parseTimestamp } from '@/core/time'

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

  test('inspectTimestamp handles valid and invalid inputs', () => {
    const ok = inspectTimestamp('1700000000', 1700000000000)
    if (!ok.ok) throw new Error('expected valid timestamp')
    expect(ok.seconds).toBe(1700000000)
    expect(ok.millis).toBe(1700000000000)
    expect(ok.relative).toBe('刚刚')
    expect(inspectTimestamp('bad-date', 0).ok).toBe(false)
  })

  test('batchConvertTimestamps converts mixed lines', () => {
    const out = batchConvertTimestamps('1700000000\nnot-a-date')
    expect(out).toContain('1700000000 -> ')
    expect(out).toContain('not-a-date -> 无效时间')
  })
})
