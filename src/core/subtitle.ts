export type SubtitleFormat = 'srt' | 'vtt' | 'ass' | 'lrc' | 'txt'
export type SubtitleInputFormat = 'srt' | 'vtt' | 'ass' | 'lrc'
export type LrcSameTimeMode = 'merge' | 'split'

export interface SubtitleCue {
  startMs: number
  endMs: number
  lines: string[]
}

export interface LrcParseOptions {
  sameTimeMode: LrcSameTimeMode
  lastDurationMs: number
}

export type SubtitleParseResult = { ok: true; cues: SubtitleCue[] } | { ok: false; error: string }

interface LrcEntry {
  startMs: number
  order: number
  text: string
}

const pad2 = (n: number): string => String(Math.floor(Math.max(0, n))).padStart(2, '0')
const pad3 = (n: number): string => String(Math.floor(Math.max(0, n))).padStart(3, '0')

const parseClockMs = (hoursRaw: string | undefined, minsRaw: string, secsRaw: string, fracRaw: string): number =>
  (hoursRaw !== void 0 ? Number(hoursRaw) * 3600000 : 0) +
  Number(minsRaw) * 60000 +
  Number(secsRaw) * 1000 +
  Number(fracRaw.padEnd(3, '0').slice(0, 3))

const parseTimedLine = (line: string): { startMs: number; endMs: number } | undefined => {
  const match = line.match(
    /^\s*(?:(\d+):)?(\d{1,2}):(\d{2})[.,](\d{1,3})\s*-->\s*(?:(\d+):)?(\d{1,2}):(\d{2})[.,](\d{1,3})/,
  )
  return match
    ? {
        startMs: parseClockMs(match[1], match[2], match[3], match[4]),
        endMs: parseClockMs(match[5], match[6], match[7], match[8]),
      }
    : void 0
}

const cleanCueText = (line: string): string => line.replace(/<\/?[^>]+>/g, '').trim()

export const parseSrt = (raw: string): SubtitleCue[] =>
  raw
    .replace(/^\uFEFF/, '')
    .replace(/\r\n?/g, '\n')
    .split(/\n{2,}/)
    .flatMap((block): SubtitleCue[] => {
      const rows = block.split('\n').map((l) => l.trimEnd())
      const timeIdx = rows.findIndex((l) => l.includes('-->'))
      if (timeIdx < 0) return []
      const span = parseTimedLine(rows[timeIdx])
      if (!span) return []
      const lines = rows
        .slice(timeIdx + 1)
        .map(cleanCueText)
        .filter((l) => l.length > 0)
      return lines.length > 0 ? [{ startMs: span.startMs, endMs: span.endMs, lines }] : []
    })

export const parseVtt = (raw: string): SubtitleCue[] =>
  raw
    .replace(/^\uFEFF/, '')
    .replace(/\r\n?/g, '\n')
    .split(/\n{2,}/)
    .flatMap((block): SubtitleCue[] => {
      const trimmed = block.trim()
      if (!trimmed || /^(WEBVTT|NOTE|STYLE|REGION)\b/.test(trimmed)) return []
      const rows = trimmed.split('\n')
      const timeIdx = rows.findIndex((l) => l.includes('-->'))
      if (timeIdx < 0) return []
      const span = parseTimedLine(rows[timeIdx])
      if (!span) return []
      const lines = rows
        .slice(timeIdx + 1)
        .map(cleanCueText)
        .filter((l) => l.length > 0)
      return lines.length > 0 ? [{ startMs: span.startMs, endMs: span.endMs, lines }] : []
    })

const parseAssClockMs = (raw: string): number | undefined => {
  const match = raw.trim().match(/^(\d+):(\d{2}):(\d{2})\.(\d{1,3})$/)
  return match ? parseClockMs(match[1], match[2], match[3], match[4]) : void 0
}

export const parseAss = (raw: string): SubtitleCue[] =>
  raw
    .replace(/^\uFEFF/, '')
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .flatMap((line): SubtitleCue[] => {
      if (!line.startsWith('Dialogue:')) return []
      const parts = line.slice('Dialogue:'.length).split(',')
      if (parts.length < 10) return []
      const startMs = parseAssClockMs(parts[1])
      const endMs = parseAssClockMs(parts[2])
      if (startMs === void 0 || endMs === void 0) return []
      const lines = parts
        .slice(9)
        .join(',')
        .replace(/\{[^}]*\}/g, '')
        .split(/\\N|\\n/g)
        .map((l) => l.trim())
        .filter((l) => l.length > 0)
      return lines.length > 0 ? [{ startMs, endMs, lines }] : []
    })

const LRC_TAG_RE = /\[(\d+):(\d{1,2})[.:](\d{1,3})\]/g

export const parseLrc = (raw: string, options: LrcParseOptions): SubtitleCue[] => {
  const entries: LrcEntry[] = []
  let order = 0
  for (const line of raw
    .replace(/^\uFEFF/, '')
    .replace(/\r\n?/g, '\n')
    .split('\n')) {
    const matches = Array.from(line.matchAll(LRC_TAG_RE))
    if (matches.length === 0) continue
    const text = line.replace(LRC_TAG_RE, '').trim()
    for (const m of matches) {
      entries.push({ startMs: parseClockMs(void 0, m[1], m[2], m[3]), order: order++, text })
    }
  }
  entries.sort((a, b) => (a.startMs !== b.startMs ? a.startMs - b.startMs : a.order - b.order))
  const grouped: { startMs: number; texts: string[] }[] = []
  for (const entry of entries) {
    const last = grouped[grouped.length - 1]
    if (last && last.startMs === entry.startMs) {
      if (entry.text.length > 0) last.texts.push(entry.text)
    } else {
      grouped.push({ startMs: entry.startMs, texts: entry.text.length > 0 ? [entry.text] : [] })
    }
  }
  const fallbackMs = Math.max(0, Math.round(options.lastDurationMs))
  const cues: SubtitleCue[] = []
  for (let i = 0; i < grouped.length; i++) {
    const item = grouped[i]
    if (item.texts.length === 0) continue
    const endMs = i + 1 < grouped.length ? Math.max(item.startMs, grouped[i + 1].startMs) : item.startMs + fallbackMs
    if (options.sameTimeMode === 'merge') cues.push({ startMs: item.startMs, endMs, lines: item.texts })
    else for (const text of item.texts) cues.push({ startMs: item.startMs, endMs, lines: [text] })
  }
  return cues
}

export const parseSubtitle = (
  raw: string,
  format: SubtitleInputFormat,
  lrcOptions: LrcParseOptions,
): SubtitleParseResult => {
  if (raw.trim().length === 0) return { ok: false, error: '输入内容为空' }
  const cues =
    format === 'srt'
      ? parseSrt(raw)
      : format === 'vtt'
        ? parseVtt(raw)
        : format === 'ass'
          ? parseAss(raw)
          : parseLrc(raw, lrcOptions)
  return cues.length > 0 ? { ok: true, cues } : { ok: false, error: `未解析到有效的 ${format.toUpperCase()} 字幕条目` }
}

export const applyOffset = (cues: readonly SubtitleCue[], offsetMs: number): SubtitleCue[] =>
  cues.map((cue) => {
    const startMs = Math.max(0, Math.round(cue.startMs + offsetMs))
    return { startMs, endMs: Math.max(startMs, Math.round(cue.endMs + offsetMs)), lines: [...cue.lines] }
  })

const formatSrtTime = (ms: number): string => {
  const safe = Math.max(0, Math.round(ms))
  return `${pad2(safe / 3600000)}:${pad2((safe % 3600000) / 60000)}:${pad2((safe % 60000) / 1000)},${pad3(safe % 1000)}`
}

const formatVttTime = (ms: number): string => {
  const safe = Math.max(0, Math.round(ms))
  return `${pad2(safe / 3600000)}:${pad2((safe % 3600000) / 60000)}:${pad2((safe % 60000) / 1000)}.${pad3(safe % 1000)}`
}

const formatAssTime = (ms: number): string => {
  const safe = Math.max(0, Math.round(ms))
  return `${Math.floor(safe / 3600000)}:${pad2((safe % 3600000) / 60000)}:${pad2((safe % 60000) / 1000)}.${pad2((safe % 1000) / 10)}`
}

const formatLrcTime = (ms: number): string => {
  const totalCs = Math.round(Math.max(0, ms) / 10)
  return `[${pad2(totalCs / 6000)}:${pad2((totalCs % 6000) / 100)}.${pad2(totalCs % 100)}]`
}

export const formatSrt = (cues: readonly SubtitleCue[]): string =>
  cues
    .map(
      (cue, idx) =>
        `${idx + 1}\n${formatSrtTime(cue.startMs)} --> ${formatSrtTime(cue.endMs)}\n${cue.lines.join('\n')}`,
    )
    .join('\n\n')

export const formatVtt = (cues: readonly SubtitleCue[]): string =>
  cues.length === 0
    ? 'WEBVTT'
    : `WEBVTT\n\n${cues.map((cue) => `${formatVttTime(cue.startMs)} --> ${formatVttTime(cue.endMs)}\n${cue.lines.join('\n')}`).join('\n\n')}`

const ASS_HEADER = `[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,Arial,54,&H00FFFFFF,&H000000FF,&H00000000,&H64000000,0,0,0,0,100,100,0,0,1,2,1,2,20,20,24,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text`

export const formatAss = (cues: readonly SubtitleCue[]): string =>
  [
    ASS_HEADER,
    ...cues.map(
      (cue) =>
        `Dialogue: 0,${formatAssTime(cue.startMs)},${formatAssTime(cue.endMs)},Default,,0,0,0,,${cue.lines.join('\\N')}`,
    ),
  ].join('\n')

export const formatLrc = (cues: readonly SubtitleCue[]): string =>
  cues.flatMap((cue) => cue.lines.map((line) => `${formatLrcTime(cue.startMs)}${line}`)).join('\n')

export const formatTxt = (cues: readonly SubtitleCue[]): string => cues.flatMap((cue) => cue.lines).join('\n')

export const formatSubtitle = (cues: readonly SubtitleCue[], format: SubtitleFormat): string =>
  format === 'srt'
    ? formatSrt(cues)
    : format === 'vtt'
      ? formatVtt(cues)
      : format === 'ass'
        ? formatAss(cues)
        : format === 'lrc'
          ? formatLrc(cues)
          : formatTxt(cues)
