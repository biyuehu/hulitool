import { describe, expect, test } from 'bun:test'
import {
  createDefaultDecisionState,
  getTotalWeight,
  parseBulkItems,
  pickWeightedItem,
  restoreDecisionState,
} from '@/core/decision'

describe('decision', () => {
  test('picks items proportionally to weights and skips disabled or zero-weight items', () => {
    const items = [
      { id: '1', name: 'A', weight: 0, enabled: true },
      { id: '2', name: 'B', weight: 3, enabled: false },
      { id: '3', name: 'C', weight: 1, enabled: true },
      { id: '4', name: 'D', weight: 3, enabled: true },
    ]
    expect(getTotalWeight(items)).toBe(4)
    const first = pickWeightedItem(items, 0.1)
    const second = pickWeightedItem(items, 0.5)
    expect(first).not.toBeNull()
    expect(second).not.toBeNull()
    if (first && second) {
      expect(first.name).toBe('C')
      expect(second.name).toBe('D')
    }
    expect(pickWeightedItem([], 0.5)).toBeNull()
  })

  test('parses bulk items with optional weights', () => {
    const parsed = parseBulkItems('火锅:3, 烤肉*2，轻食')
    expect(parsed.map((i) => ({ name: i.name, weight: i.weight }))).toEqual([
      { name: '火锅', weight: 3 },
      { name: '烤肉', weight: 2 },
      { name: '轻食', weight: 1 },
    ])
  })

  test('restores valid persisted state and falls back safely on invalid JSON', () => {
    const state = createDefaultDecisionState()
    const restored = restoreDecisionState(JSON.stringify(state))
    expect(restored.collections.length).toBe(state.collections.length)
    expect(restoreDecisionState('bad-json').collections.length).toBe(state.collections.length)
  })
})
