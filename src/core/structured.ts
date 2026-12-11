import { dump as dumpYaml, load as loadYaml } from 'js-yaml'
import { parse as parseToml, stringify as stringifyToml } from 'smol-toml'
import { err, flatMapOutcome, mapOutcome, type Outcome, toErrorMessage, tryOutcome } from '@/core/outcome'

export type StructuredFormat = 'json' | 'yaml' | 'toml'

export const parseStructured = (input: string, format: StructuredFormat): Outcome<unknown> =>
  tryOutcome(() => {
    if (format === 'json') return JSON.parse(input)
    if (format === 'yaml') return loadYaml(input)
    return parseToml(input)
  }, toErrorMessage)

export const stringifyStructured = (data: unknown, format: StructuredFormat): Outcome<string> =>
  tryOutcome(() => {
    if (format === 'json') return JSON.stringify(data, null, 2)
    if (format === 'yaml') return dumpYaml(data, { indent: 2, lineWidth: 120 })
    if (typeof data !== 'object' || data === null || Array.isArray(data)) {
      throw new Error('TOML 顶层必须是键值对对象 (Table)')
    }
    return stringifyToml(data as Record<string, unknown>)
  }, toErrorMessage)

export const convertStructured = (
  input: string,
  from: StructuredFormat,
  to: StructuredFormat,
): { ok: true; output: string } | { ok: false; error: string } => {
  if (input.trim().length === 0) return { ok: false, error: '请输入要转换的内容' }
  const converted = flatMapOutcome(parseStructured(input, from), (parsed) => stringifyStructured(parsed, to))
  const mapped = mapOutcome(converted, (output) => ({ ok: true as const, output }))
  return mapped.ok ? mapped.value : err(mapped.error)
}
