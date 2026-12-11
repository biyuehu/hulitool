import type { App } from 'vue'
import type { Router } from 'vue-router'
import { ZodError } from 'zod'
import { HttpError } from '@/api'
import { tipError } from '@/utils/browser'

export const formatErrorMessage = (err: unknown): string => {
  if (err instanceof ZodError) return '接口返回数据格式异常，请稍后重试'
  if (err instanceof HttpError) {
    if (err.status === 404) return '请求的资源不存在 (404)'
    if (err.status === 429) return '请求过于频繁，请稍后再试 (429)'
    if (err.status >= 500) return `服务端异常 (${err.status})，请稍后重试`
    return `请求失败 (${err.status})`
  }
  if (err instanceof TypeError && err.message.toLowerCase().includes('fetch'))
    return '网络连接失败，请检查网络或跨域限制'
  if (err instanceof SyntaxError) return `格式错误：${err.message}`
  if (err instanceof Error) return err.message || '操作失败，请稍后重试'
  return typeof err === 'string' && err.length > 0 ? err : '发生未知错误，请稍后重试'
}

const isIgnoredMduiError = (err: unknown): boolean => {
  const msg = typeof err === 'string' ? err : err instanceof Error ? err.message : ''
  const stack = err instanceof Error ? (err.stack ?? '') : ''
  if (msg.includes('ResizeObserver loop')) return true
  if (msg.includes("setting 'hidden'") && stack.includes('mdui')) return true
  return false
}

export const reportError = (context: string, err: unknown): void => {
  if (isIgnoredMduiError(err)) return
  console.error(`[${context}]`, err)
  tipError(formatErrorMessage(err))
}

export const registerGlobalErrorHandlers = (app: App, router: Router): void => {
  app.config.errorHandler = (err, _instance, info) => reportError(`Vue:${info}`, err)
  window.addEventListener('unhandledrejection', (event) => reportError('UnhandledRejection', event.reason))
  window.addEventListener('error', (event) => reportError('WindowError', event.error ?? event.message))
  router.onError((err) => reportError('Router', err))
}
