import { describe, expect, test } from 'bun:test'
import { getChordNotes, getIntervalInfo, getScaleNotes, noteToFrequency } from '@/core/music'

describe('music', () => {
  test('getIntervalInfo computes semitones and interval name', () => {
    expect(getIntervalInfo('C', 'G')).toEqual({ semitones: 7, name: '纯五度' })
  })

  test('getScaleNotes and getChordNotes compute notes from root', () => {
    expect(getScaleNotes('C', '大调')).toEqual(['C', 'D', 'E', 'F', 'G', 'A', 'B'])
    expect(getChordNotes('A', '小三和弦')).toEqual(['A', 'C', 'E'])
  })

  test('noteToFrequency returns 440 Hz for A4', () => {
    expect(noteToFrequency('A', 4)).toBe(440)
  })
})
