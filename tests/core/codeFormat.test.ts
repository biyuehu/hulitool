import { describe, expect, test } from 'bun:test'
import {
  formatCss,
  formatHtml,
  formatJs,
  formatJson,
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
})
