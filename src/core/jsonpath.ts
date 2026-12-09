import { JSONPath } from 'jsonpath-plus'

export type JsonPathResult = { ok: true; values: unknown } | { ok: false; error: string }

export const queryJsonPath = (jsonInput: string, path: string): JsonPathResult => {
  const trimmedPath = path.trim()
  if (jsonInput.trim().length === 0) return { ok: false, error: '请输入 JSON 数据' }
  if (trimmedPath.length === 0) return { ok: false, error: '请输入 JSONPath 表达式' }
  try {
    const parsed = JSON.parse(jsonInput) as object
    return { ok: true, values: JSONPath({ path: trimmedPath, json: parsed }) }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) }
  }
}
