export const REGEX_FLAGS = ['g', 'i', 'm', 's', 'u'] as const
export type RegexFlag = (typeof REGEX_FLAGS)[number]

export interface RegexPreset {
  label: string
  pattern: string
  flags: RegexFlag[]
  sample: string
}

export const REGEX_PRESETS: RegexPreset[] = [
  {
    label: '邮箱',
    pattern: '[\\w.+-]+@[\\w-]+\\.[\\w.-]+',
    flags: ['g'],
    sample: '联系邮箱：test@example.com 或 dev-team@foxtool.icu',
  },
  {
    label: 'URL',
    pattern: 'https?:\\/\\/[\\w.-]+(?:\\/[\\w./?%&=-]*)?',
    flags: ['g', 'i'],
    sample: '官网 https://hotaru.icu/#/tool/regex?tab=1 与 http://localhost:5173',
  },
  {
    label: 'IPv4',
    pattern: '\\b(?:25[0-5]|2[0-4]\\d|[01]?\\d\\d?)(?:\\.(?:25[0-5]|2[0-4]\\d|[01]?\\d\\d?)){3}\\b',
    flags: ['g'],
    sample: '内网 192.168.1.1，网关 10.0.0.1，无效 999.1.1.1',
  },
  {
    label: 'UUID',
    pattern: '[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}',
    flags: ['g', 'i'],
    sample: 'id=550e8400-e29b-41d4-a716-446655440000',
  },
  {
    label: 'SemVer',
    pattern: '\\bv?(\\d+)\\.(\\d+)\\.(\\d+)(?:-([0-9A-Za-z.-]+))?\\b',
    flags: ['g'],
    sample: '版本 v2.0.0-beta.1 与 1.14.5',
  },
]

export interface RegexMatch {
  index: number
  text: string
  groups: string[]
}

export interface RegexSegment {
  text: string
  matched: boolean
  matchIndex: number
}

export type RegexEvalResult =
  | { ok: true; matches: RegexMatch[]; segments: RegexSegment[]; replaced: string; truncated: boolean }
  | { ok: false; error: string }

export const evaluateRegex = (
  pattern: string,
  flags: string,
  text: string,
  replaceWith: string,
  maxMatches: number,
): RegexEvalResult => {
  if (pattern.length === 0) {
    return {
      ok: true,
      matches: [],
      segments: text.length > 0 ? [{ text, matched: false, matchIndex: -1 }] : [],
      replaced: text,
      truncated: false,
    }
  }
  let regex: RegExp
  try {
    regex = new RegExp(pattern, flags)
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) }
  }
  const matches: RegexMatch[] = []
  const segments: RegexSegment[] = []
  let cursor = 0
  let truncated = false
  if (regex.global) {
    let m: RegExpExecArray | null
    while ((m = regex.exec(text)) !== null) {
      if (matches.length >= maxMatches) {
        truncated = true
        break
      }
      if (m.index > cursor) segments.push({ text: text.slice(cursor, m.index), matched: false, matchIndex: -1 })
      const matchIdx = matches.length
      matches.push({ index: m.index, text: m[0], groups: m.slice(1).map((g) => g ?? '') })
      if (m[0].length > 0) segments.push({ text: m[0], matched: true, matchIndex: matchIdx })
      cursor = m.index + m[0].length
      if (m[0].length === 0) {
        if (regex.lastIndex >= text.length) break
        regex.lastIndex += 1
      }
    }
  } else {
    const m = regex.exec(text)
    if (m) {
      if (m.index > 0) segments.push({ text: text.slice(0, m.index), matched: false, matchIndex: -1 })
      matches.push({ index: m.index, text: m[0], groups: m.slice(1).map((g) => g ?? '') })
      if (m[0].length > 0) segments.push({ text: m[0], matched: true, matchIndex: 0 })
      cursor = m.index + m[0].length
    }
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor), matched: false, matchIndex: -1 })
  return {
    ok: true,
    matches,
    segments,
    replaced: text.replace(new RegExp(pattern, flags), replaceWith),
    truncated,
  }
}
