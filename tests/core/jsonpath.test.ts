import { describe, expect, test } from 'bun:test'
import { queryJsonPath } from '@/core/jsonpath'

const SAMPLE = JSON.stringify({
  items: [
    { id: 1, name: 'Book', price: 29 },
    { id: 2, name: 'Keyboard', price: 199 },
    { id: 3, name: 'Sticker', price: 9 },
  ],
  meta: { id: 99 },
})

describe('jsonpath', () => {
  test('queryJsonPath supports wildcards, deep scan, slices, and filters', () => {
    expect(queryJsonPath(SAMPLE, '$.items[*].id')).toEqual({ ok: true, values: [1, 2, 3] })
    expect(queryJsonPath(SAMPLE, '$..id')).toEqual({ ok: true, values: [1, 2, 3, 99] })
    expect(queryJsonPath(SAMPLE, '$.items[0:2].name')).toEqual({ ok: true, values: ['Book', 'Keyboard'] })
    expect(queryJsonPath(SAMPLE, '$.items[?(@.price < 50)].name')).toEqual({ ok: true, values: ['Book', 'Sticker'] })
  })

  test('queryJsonPath returns error on empty or invalid JSON', () => {
    expect(queryJsonPath('', '$.a').ok).toBe(false)
    expect(queryJsonPath('{bad}', '$.a').ok).toBe(false)
    expect(queryJsonPath(SAMPLE, '').ok).toBe(false)
  })
})
