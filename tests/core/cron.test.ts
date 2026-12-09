import { describe, expect, test } from 'bun:test'
import { describeCron, previewCronRuns } from '@/core/cron'

describe('cron', () => {
  test('previewCronRuns computes upcoming runs in given timezone', () => {
    const res = previewCronRuns('0 12 * * *', 3, 'Asia/Shanghai', new Date('2026-01-01T00:00:00Z'))
    if (!res.ok) throw new Error('expected valid cron')
    expect(res.runs).toHaveLength(3)
    expect(describeCron('*/5 * * * *')).toContain('每 5 分')
  })

  test('previewCronRuns returns error for invalid cron expression', () => {
    expect(previewCronRuns('not-a-cron', 5, 'UTC', new Date()).ok).toBe(false)
    expect(previewCronRuns('', 5, 'UTC', new Date()).ok).toBe(false)
  })
})
