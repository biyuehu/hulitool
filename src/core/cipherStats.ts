const MORSE_MAP: Record<string, string> = {
  A: '.-',
  B: '-...',
  C: '-.-.',
  D: '-..',
  E: '.',
  F: '..-.',
  G: '--.',
  H: '....',
  I: '..',
  J: '.---',
  K: '-.-',
  L: '.-..',
  M: '--',
  N: '-.',
  O: '---',
  P: '.--.',
  Q: '--.-',
  R: '.-.',
  S: '...',
  T: '-',
  U: '..-',
  V: '...-',
  W: '.--',
  X: '-..-',
  Y: '-.--',
  Z: '--..',
  '0': '-----',
  '1': '.----',
  '2': '..---',
  '3': '...--',
  '4': '....-',
  '5': '.....',
  '6': '-....',
  '7': '--...',
  '8': '---..',
  '9': '----.',
  '.': '.-.-.-',
  ',': '--..--',
  '?': '..--..',
  '/': '-..-.',
  '-': '-....-',
  '(': '-.--.',
  ')': '-.--.-',
}

const REVERSE_MORSE: Record<string, string> = Object.fromEntries(Object.entries(MORSE_MAP).map(([k, v]) => [v, k]))

export const encodeMorse = (text: string): string =>
  text
    .toUpperCase()
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0)
    .map((word) =>
      Array.from(word)
        .map((ch) => MORSE_MAP[ch] ?? '?')
        .join(' '),
    )
    .join(' / ')

export const decodeMorse = (morse: string): string =>
  morse
    .trim()
    .split(/\s*\/\s*/)
    .filter((w) => w.length > 0)
    .map((word) =>
      word
        .trim()
        .split(/\s+/)
        .map((code) => REVERSE_MORSE[code] ?? '?')
        .join(''),
    )
    .join(' ')

const BRAILLE_MAP: Record<string, string> = {
  a: '⠁',
  b: '⠃',
  c: '⠉',
  d: '⠙',
  e: '⠑',
  f: '⠋',
  g: '⠛',
  h: '⠓',
  i: '⠊',
  j: '⠚',
  k: '⠅',
  l: '⠇',
  m: '⠍',
  n: '⠝',
  o: '⠕',
  p: '⠏',
  q: '⠟',
  r: '⠗',
  s: '⠎',
  t: '⠞',
  u: '⠥',
  v: '⠧',
  w: '⠺',
  x: '⠭',
  y: '⠽',
  z: '⠵',
  ' ': '⠀',
}

const REVERSE_BRAILLE: Record<string, string> = Object.fromEntries(Object.entries(BRAILLE_MAP).map(([k, v]) => [v, k]))

export const encodeBraille = (text: string): string =>
  Array.from(text.toLowerCase())
    .map((ch) => BRAILLE_MAP[ch] ?? ch)
    .join('')

export const decodeBraille = (text: string): string =>
  Array.from(text)
    .map((ch) => REVERSE_BRAILLE[ch] ?? ch)
    .join('')

export type CaesarMode = 'alpha' | 'ascii'

export const caesarShift = (text: string, shift: number, mode: CaesarMode): string =>
  Array.from(text)
    .map((ch) => {
      const code = ch.charCodeAt(0)
      if (mode === 'ascii') {
        if (code < 32 || code > 126) return ch
        const offset = (((code - 32 + shift) % 95) + 95) % 95
        return String.fromCharCode(32 + offset)
      }
      if (code >= 65 && code <= 90) {
        return String.fromCharCode(65 + ((((code - 65 + shift) % 26) + 26) % 26))
      }
      if (code >= 97 && code <= 122) {
        return String.fromCharCode(97 + ((((code - 97 + shift) % 26) + 26) % 26))
      }
      return ch
    })
    .join('')

export interface TextStats {
  totalChars: number
  cjkChars: number
  latinWords: number
  bytes: number
  readingMinutes: number
  topTokens: { token: string; count: number }[]
}

export const analyzeTextStats = (text: string): TextStats => {
  const cjkMatches = text.match(/[\u4e00-\u9fff]/g) ?? []
  const wordMatches = text.toLowerCase().match(/[a-z0-9]+(?:'[a-z]+)?/g) ?? []
  const freq = new Map<string, number>()
  for (const token of [...cjkMatches, ...wordMatches]) freq.set(token, (freq.get(token) ?? 0) + 1)
  const topTokens = Array.from(freq.entries())
    .map(([token, count]) => ({ token, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 15)
  const units = cjkMatches.length + wordMatches.length
  return {
    totalChars: Array.from(text).length,
    cjkChars: cjkMatches.length,
    latinWords: wordMatches.length,
    bytes: new TextEncoder().encode(text).length,
    readingMinutes: units === 0 ? 0 : Math.max(1, Math.ceil(units / 300)),
    topTokens,
  }
}
