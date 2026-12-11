import { describe, expect, test } from 'bun:test'
import { z } from 'zod'
import { HttpError } from '@/api'
import { formatErrorMessage, reportError } from '@/utils/errorHandler'

describe('errorHandler.formatErrorMessage', () => {
  test('maps ZodError to user-friendly response message', () => {
    const res = z.object({ id: z.number() }).safeParse({ id: 'bad' })
    if (res.success) throw new Error('expected parse failure')
    expect(formatErrorMessage(res.error)).toBe('接口返回数据格式异常，请稍后重试')
  })

  test('maps HttpError status codes to distinct messages', () => {
    expect(formatErrorMessage(new HttpError(404, '/x'))).toBe('请求的资源不存在 (404)')
    expect(formatErrorMessage(new HttpError(429, '/x'))).toBe('请求过于频繁，请稍后再试 (429)')
    expect(formatErrorMessage(new HttpError(502, '/x'))).toBe('服务端异常 (502)，请稍后重试')
    expect(formatErrorMessage(new HttpError(400, '/x'))).toBe('请求失败 (400)')
  })

  test('maps fetch TypeError to network message', () => {
    expect(formatErrorMessage(new TypeError('Failed to fetch'))).toBe('网络连接失败，请检查网络或跨域限制')
  })

  test('maps SyntaxError, Error, string, and unknown fallback', () => {
    expect(formatErrorMessage(new SyntaxError('Unexpected token'))).toBe('格式错误：Unexpected token')
    expect(formatErrorMessage(new Error('自定义失败'))).toBe('自定义失败')
    expect(formatErrorMessage('字符串错误')).toBe('字符串错误')
    expect(formatErrorMessage(null)).toBe('发生未知错误，请稍后重试')
  })

  test('ignores ResizeObserver loop notifications in reportError', () => {
    const origError = console.error
    let called = false
    console.error = (): void => {
      called = true
    }
    reportError('WindowError', 'ResizeObserver loop completed with undelivered notifications.')
    reportError('WindowError', new Error('ResizeObserver loop limit exceeded'))
    console.error = origError
    expect(called).toBe(false)
  })
})
