import { describe, expect, test } from 'bun:test'
import {
  applyOffset,
  formatAss,
  formatLrc,
  formatSrt,
  formatTxt,
  formatVtt,
  parseAss,
  parseLrc,
  parseSrt,
  parseSubtitle,
  parseVtt,
} from '@/core/subtitle'

describe('subtitle', () => {
  test('expands multi-timestamp LRC lines and sorts ascending with configurable fallback duration', () => {
    const raw = '[00:15.50][00:02.100]Chorus line\n[00:08.00]Verse line'
    const cues = parseLrc(raw, { sameTimeMode: 'merge', lastDurationMs: 4000 })
    expect(cues).toEqual([
      { startMs: 2100, endMs: 8000, lines: ['Chorus line'] },
      { startMs: 8000, endMs: 15500, lines: ['Verse line'] },
      { startMs: 15500, endMs: 19500, lines: ['Chorus line'] },
    ])
  })

  test('supports merging bilingual lines or keeping split cues for identical LRC timestamps', () => {
    const raw = '[00:01.00]Original\n[00:01.00]Translation\n[00:04.00]Next'
    const merged = parseLrc(raw, { sameTimeMode: 'merge', lastDurationMs: 3000 })
    expect(merged).toEqual([
      { startMs: 1000, endMs: 4000, lines: ['Original', 'Translation'] },
      { startMs: 4000, endMs: 7000, lines: ['Next'] },
    ])
    const split = parseLrc(raw, { sameTimeMode: 'split', lastDurationMs: 3000 })
    expect(split).toEqual([
      { startMs: 1000, endMs: 4000, lines: ['Original'] },
      { startMs: 1000, endMs: 4000, lines: ['Translation'] },
      { startMs: 4000, endMs: 7000, lines: ['Next'] },
    ])
  })

  test('applies positive and negative time offsets with zero lower clamp', () => {
    const cues = [
      { startMs: 500, endMs: 2000, lines: ['First'] },
      { startMs: 3000, endMs: 5000, lines: ['Second'] },
    ]
    expect(applyOffset(cues, -1200)).toEqual([
      { startMs: 0, endMs: 800, lines: ['First'] },
      { startMs: 1800, endMs: 3800, lines: ['Second'] },
    ])
    expect(applyOffset(cues, -6000)).toEqual([
      { startMs: 0, endMs: 0, lines: ['First'] },
      { startMs: 0, endMs: 0, lines: ['Second'] },
    ])
  })

  test('converts between SRT, WebVTT, LRC, ASS, and TXT', () => {
    const srtInput = '1\n00:00:01,200 --> 00:00:03,450\nHello\nWorld\n\n2\n00:00:04,000 --> 00:00:06,000\nSecond'
    const fromSrt = parseSrt(srtInput)
    expect(fromSrt).toEqual([
      { startMs: 1200, endMs: 3450, lines: ['Hello', 'World'] },
      { startMs: 4000, endMs: 6000, lines: ['Second'] },
    ])

    const vttOut = formatVtt(fromSrt)
    expect(vttOut).toContain('WEBVTT')
    expect(vttOut).toContain('00:00:01.200 --> 00:00:03.450')
    expect(parseVtt(vttOut)).toEqual(fromSrt)
    expect(formatSrt(parseVtt(vttOut))).toBe(srtInput)

    const lrcOut = formatLrc(fromSrt)
    expect(lrcOut).toBe('[00:01.20]Hello\n[00:01.20]World\n[00:04.00]Second')
    expect(parseLrc(lrcOut, { sameTimeMode: 'merge', lastDurationMs: 2000 })).toEqual([
      { startMs: 1200, endMs: 4000, lines: ['Hello', 'World'] },
      { startMs: 4000, endMs: 6000, lines: ['Second'] },
    ])

    const assOut = formatAss(fromSrt)
    expect(assOut).toContain('[Script Info]')
    expect(assOut).toContain('[V4+ Styles]')
    expect(assOut).toContain('[Events]')
    expect(assOut).toContain('Dialogue: 0,0:00:01.20,0:00:03.45,Default,,0,0,0,,Hello\\NWorld')
    expect(parseAss(assOut)).toEqual(fromSrt)

    expect(formatTxt(fromSrt)).toBe('Hello\nWorld\nSecond')
    expect(parseSubtitle('   ', 'srt', { sameTimeMode: 'merge', lastDurationMs: 3000 }).ok).toBe(false)
  })
})
