import { describe, expect, test } from 'bun:test'
import {
  decodeJsonUnicode,
  encodeJsonUnicode,
  formatCss,
  formatHtml,
  formatJs,
  formatJson,
  obfuscateJs,
  validateJson,
  zipCss,
  zipHtml,
  zipJs,
  zipJson,
} from '@/core/codeFormat'

describe('codeFormat', () => {
  test('formatHtml indents nested tags', () => {
    expect(formatHtml('<div><span>hi</span></div>')).toBe('<div><span>hi</span></div>')
    expect(formatHtml('<div>\n<span>hi</span>\n</div>')).toBe('<div>\n    <span>hi</span>\n</div>')
  })

  test('zipHtml returns empty string for empty input', () => {
    expect(zipHtml('')).toBe('')
  })

  test('zipHtml strips comments and newlines', () => {
    expect(zipHtml('<!-- note --><div>\n<span>hi</span>\n</div>')).toBe('<div><span>hi</span></div>')
  })

  test('formatCss indents rule declarations', () => {
    expect(formatCss('body{color:red}')).toBe('body {\n    color: red\n}')
  })

  test('zipCss strips comments, whitespace, and trailing semicolons', () => {
    expect(zipCss('/* c */ body { color: red; }')).toBe('body{color:red}')
  })

  test('formatJs indents block statements', () => {
    expect(formatJs('function f(){return 1}')).toBe('function f() {\n    return 1\n}')
  })

  test('zipJs returns empty string for empty input', () => {
    expect(zipJs('')).toBe('')
  })

  test('zipJs strips comments and line breaks', () => {
    expect(zipJs('// c\nconst a = 1;\nconst b = 2;')).toBe('const a = 1;const b = 2;')
  })

  test('validateJson returns ok true for valid JSON', () => {
    expect(validateJson('{"a":1}')).toEqual({ ok: true })
  })

  test('validateJson returns ok false for invalid JSON', () => {
    const res = validateJson('{a:1}')
    expect(res.ok).toBe(false)
  })

  test('formatJson formats minified JSON with 4 spaces', () => {
    expect(formatJson('{"a":1}')).toBe('{\n    "a": 1\n}')
  })

  test('zipJson minifies valid JSON', () => {
    expect(zipJson('{\n  "a": 1,\n  "b": "x y"\n}')).toBe('{"a":1,"b":"x y"}')
  })

  test('zipJson strips whitespace when input is invalid JSON', () => {
    expect(zipJson('{ a : 1 }')).toBe('{a:1}')
  })

  test('obfuscateJs returns empty string for empty input', () => {
    expect(obfuscateJs('')).toBe('')
  })

  test('obfuscateJs hides source literal and executes identically', () => {
    const out = obfuscateJs('globalThis.__romitoolObfTest = "你好romitool"')
    expect(out).not.toContain('你好romitool')
    new Function(out)()
    expect((globalThis as Record<string, unknown>).__romitoolObfTest).toBe('你好romitool')
    delete (globalThis as Record<string, unknown>).__romitoolObfTest
  })

  test('encodeJsonUnicode escapes non-ASCII chars including surrogate pairs in keys and values', () => {
    expect(encodeJsonUnicode('{"键":"值a1🦊"}')).toBe('{"\\u952e":"\\u503ca1\\ud83e\\udd8a"}')
  })

  test('decodeJsonUnicode restores unicode escapes while preserving escaped backslashes, quotes, and control chars', () => {
    expect(decodeJsonUnicode('{"\\u952e":"\\u503c\\ud83e\\udd8a\\\\u952e\\u0022\\u000a"}')).toBe(
      '{"键":"值🦊\\\\u952e\\u0022\\u000a"}',
    )
  })

  test('encodeJsonUnicode and decodeJsonUnicode throw on invalid JSON', () => {
    expect(() => encodeJsonUnicode('{bad}')).toThrow()
    expect(() => decodeJsonUnicode('{bad}')).toThrow()
  })
})
