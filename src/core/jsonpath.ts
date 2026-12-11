import { JSONPath } from 'jsonpath-plus'
import { err, type Outcome, toErrorMessage, tryOutcome } from '@/core/outcome'

export type JsonPathResult = { ok: true; values: unknown } | { ok: false; error: string }

export const queryJsonPath = (jsonInput: string, path: string): JsonPathResult => {
  const trimmedPath = path.trim()
  if (jsonInput.trim().length === 0) return { ok: false, error: '请输入 JSON 数据' }
  if (trimmedPath.length === 0) return { ok: false, error: '请输入 JSONPath 表达式' }
  const queried: Outcome<unknown> = tryOutcome(
    () => JSONPath({ path: trimmedPath, json: JSON.parse(jsonInput) as object }),
    toErrorMessage,
  )
  return queried.ok ? { ok: true, values: queried.value } : err(queried.error)
}
