const ASCII_PRINTABLE = ` !"#&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^—·abcdefghijklmnopqrstuvwxyz{|}~\n`

const HTML_ENCODE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  ' ': '&nbsp;',
  "'": '&#39;',
  '"': '&quot;',
}

const HTML_DECODE_MAP: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&nbsp;': ' ',
  '&#39;': "'",
  '&quot;': '"',
}

const TEXT_ENCODE_MAP: Record<string, string> = {
  '\\': '\\\\',
  '\r': '\\r',
  '\n': '\\n',
  '\t': '\\t',
  '\b': '\\b',
  '"': '\\"',
  "'": "\\'",
}

const TEXT_DECODE_MAP: Record<string, string> = {
  '\\r': '\r',
  '\\n': '\n',
  '\\t': '\t',
  '\\b': '\b',
  '\\\\': '\\',
  '\\"': '"',
  "\\'": "'",
}

const replaceByMap = (code: string, map: Record<string, string>, pattern: RegExp): string =>
  code.length === 0 ? '' : code.replace(pattern, (m) => map[m])

export const encodeHtml = (code: string): string => replaceByMap(code, HTML_ENCODE_MAP, /[&<> '"]/g)

export const decodeHtml = (code: string): string => replaceByMap(code, HTML_DECODE_MAP, /&(amp|lt|gt|nbsp|#39|quot);/g)

export const encodeText = (code: string): string => replaceByMap(code, TEXT_ENCODE_MAP, /[\\\r\n\t\b"']/g)

export const decodeText = (code: string): string => replaceByMap(code, TEXT_DECODE_MAP, /\\[rntb\\'"]/g)

const formatJsUnicode = (cp: number): string =>
  cp <= 0xffff ? `\\u${cp.toString(16).padStart(4, '0')}` : `\\u{${cp.toString(16)}}`

export const encodeUnicode = (code: string, mode: 0 | 1, isDecimal: boolean, all: boolean): string =>
  Array.from(code)
    .map((ch) => {
      if (ASCII_PRINTABLE.includes(ch) && !all) return ch
      const cp = ch.codePointAt(0) ?? 0
      if (mode === 1) return `&#${isDecimal ? cp.toString(10) : `x${cp.toString(16).toUpperCase()}`};`
      return formatJsUnicode(cp)
    })
    .join('')

export const decodeUnicode = (code: string): string =>
  code
    .replace(/\\u\{([0-9a-fA-F]+)\}/g, (_, hex: string) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/\\u([0-9a-fA-F]{4})/g, (_, hex: string) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&#x([0-9a-fA-F]+);/gi, (_, hex: string) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec: string) => String.fromCodePoint(parseInt(dec, 10)))

export interface UnicodeCharInfo {
  char: string
  codePoint: string
  decimal: number
  utf8Hex: string
  utf16Hex: string
  jsEscape: string
  htmlDec: string
  htmlHex: string
}

export interface UnicodeInspectResult {
  chars: UnicodeCharInfo[]
  truncated: boolean
}

export const inspectUnicodeChars = (text: string, limit: number): UnicodeInspectResult => {
  const encoder = new TextEncoder()
  const symbols = Array.from(text)
  const truncated = symbols.length > limit
  const chars = symbols.slice(0, limit).map((ch) => {
    const cp = ch.codePointAt(0) ?? 0
    const utf8Hex = Array.from(encoder.encode(ch), (b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' ')
    const utf16Units: string[] = []
    for (let i = 0; i < ch.length; i++) utf16Units.push(ch.charCodeAt(i).toString(16).toUpperCase().padStart(4, '0'))
    return {
      char: ch,
      codePoint: `U+${cp.toString(16).toUpperCase().padStart(4, '0')}`,
      decimal: cp,
      utf8Hex,
      utf16Hex: utf16Units.join(' '),
      jsEscape: formatJsUnicode(cp),
      htmlDec: `&#${cp};`,
      htmlHex: `&#x${cp.toString(16).toUpperCase()};`,
    }
  })
  return { chars, truncated }
}
