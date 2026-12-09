import { describe, expect, test } from 'bun:test'
import {
  decodeHtml,
  decodeText,
  decodeUnicode,
  encodeHtml,
  encodeText,
  encodeUnicode,
  inspectUnicodeChars,
} from '@/core/codec'

describe('codec', () => {
  test('encodeHtml escapes HTML special characters', () => {
    expect(encodeHtml(`<a href="x">'hi' &</a>`)).toBe(
      '&lt;a&nbsp;href=&quot;x&quot;&gt;&#39;hi&#39;&nbsp;&amp;&lt;/a&gt;',
    )
  })

  test('decodeHtml restores escaped HTML entities', () => {
    expect(decodeHtml('&lt;a&nbsp;href=&quot;x&quot;&gt;&#39;hi&#39;&nbsp;&amp;&lt;/a&gt;')).toBe(
      `<a href="x">'hi' &</a>`,
    )
  })

  test('encodeText and decodeText roundtrip control and quote characters', () => {
    const raw = 'line1\n"line2"\\\'end'
    expect(decodeText(encodeText(raw))).toBe(raw)
  })

  test('encodeUnicode preserves ASCII when all is false', () => {
    expect(encodeUnicode('hi宇宙', 0, false, false)).toBe('hi\\u5b87\\u5b99')
  })

  test('encodeUnicode encodes ASCII when all is true', () => {
    expect(encodeUnicode('a', 0, false, true)).toBe('\\u0061')
  })

  test('encodeUnicode formats HTML numeric entities in mode 1', () => {
    expect(encodeUnicode('A', 1, true, true)).toBe('&#65;')
    expect(encodeUnicode('A', 1, false, true)).toBe('&#x41;')
  })

  test('decodeUnicode restores escaped unicode sequences, code points, and HTML entities', () => {
    expect(decodeUnicode('hi\\u5b87\\u5b99\\u{1f98a}&#65;&#x42;\n!')).toBe('hi宇宙🦊AB\n!')
  })

  test('inspectUnicodeChars returns code point, UTF-8/16 hex, and truncation flag', () => {
    const res = inspectUnicodeChars('A🦊!', 2)
    expect(res.truncated).toBe(true)
    expect(res.chars).toHaveLength(2)
    expect(res.chars[1]).toEqual({
      char: '🦊',
      codePoint: 'U+1F98A',
      decimal: 129418,
      utf8Hex: 'F0 9F A6 8A',
      utf16Hex: 'D83E DD8A',
      jsEscape: '\\u{1f98a}',
      htmlDec: '&#129418;',
      htmlHex: '&#x1F98A;',
    })
  })
})
