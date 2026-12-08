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

export const encodeUnicode = (code: string, mode: 0 | 1, isDecimal: boolean, all: boolean): string =>
  code
    .split('')
    .map((key) =>
      ASCII_PRINTABLE.includes(key) && !all
        ? key
        : mode === 1
          ? `&#${key.charCodeAt(0).toString(isDecimal ? 10 : 16)}`.toUpperCase()
          : `\\u${key.charCodeAt(0).toString(16).padStart(4, '0')}`,
    )
    .join('')

export const decodeUnicode = (code: string): string =>
  JSON.parse(
    `{"text": "${code
      .replace(/\\/g, '\\\\')
      .replace(/\r/g, '\\r')
      .replace(/\n/g, '\\n')
      .replace(/\t/g, '\\t')
      .replace(/\b/g, '\\b')
      .replace(/"/g, '\\"')
      .replace(/'/g, "\\'")
      .replace(/\\\\u/g, '\\u')}"}`,
  ).text
