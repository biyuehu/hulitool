import { dump as dumpYaml, load as loadYaml } from 'js-yaml'
import { parse as parseToml, stringify as stringifyToml } from 'smol-toml'

export type StructuredFormat = 'json' | 'yaml' | 'toml'

export const parseStructured = (input: string, format: StructuredFormat): unknown => {
  if (format === 'json') return JSON.parse(input)
  if (format === 'yaml') return loadYaml(input)
  return parseToml(input)
}

export const stringifyStructured = (data: unknown, format: StructuredFormat): string => {
  if (format === 'json') return JSON.stringify(data, null, 2)
  if (format === 'yaml') return dumpYaml(data, { indent: 2, lineWidth: 120 })
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    throw new Error('TOML 顶层必须是键值对对象 (Table)')
  }
  return stringifyToml(data as Record<string, unknown>)
}

export const convertStructured = (
  input: string,
  from: StructuredFormat,
  to: StructuredFormat,
): { ok: true; output: string } | { ok: false; error: string } => {
  if (input.trim().length === 0) return { ok: false, error: '请输入要转换的内容' }
  try {
    return { ok: true, output: stringifyStructured(parseStructured(input, from), to) }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) }
  }
}

type PathStep =
  | { kind: 'key'; key: string }
  | { kind: 'deep'; key: string }
  | { kind: 'index'; index: number }
  | { kind: 'wildcard' }

const parsePathSteps = (path: string): PathStep[] => {
  const trimmed = path.trim()
  if (!trimmed.startsWith('$')) throw new Error('路径必须以 $ 开头')
  const steps: PathStep[] = []
  let i = 1
  while (i < trimmed.length) {
    if (trimmed.startsWith('..', i)) {
      i += 2
      const start = i
      while (i < trimmed.length && trimmed[i] !== '.' && trimmed[i] !== '[') i++
      const key = trimmed.slice(start, i)
      if (!key) throw new Error('递归操作符 .. 后缺少键名')
      steps.push({ kind: 'deep', key })
    } else if (trimmed[i] === '.') {
      i++
      if (trimmed[i] === '*') {
        steps.push({ kind: 'wildcard' })
        i++
      } else {
        const start = i
        while (i < trimmed.length && trimmed[i] !== '.' && trimmed[i] !== '[') i++
        const key = trimmed.slice(start, i)
        if (!key) throw new Error('点号后缺少键名')
        steps.push({ kind: 'key', key })
      }
    } else if (trimmed[i] === '[') {
      const close = trimmed.indexOf(']', i)
      if (close === -1) throw new Error('缺少右括号 ]')
      const inner = trimmed.slice(i + 1, close).trim()
      if (inner === '*') {
        steps.push({ kind: 'wildcard' })
      } else if (/^-?\d+$/.test(inner)) {
        steps.push({ kind: 'index', index: Number(inner) })
      } else if ((inner.startsWith("'") && inner.endsWith("'")) || (inner.startsWith('"') && inner.endsWith('"'))) {
        steps.push({ kind: 'key', key: inner.slice(1, -1) })
      } else {
        throw new Error(`不支持的下标表达式：[${inner}]`)
      }
      i = close + 1
    } else {
      throw new Error(`无法解析路径字符：${trimmed[i]}`)
    }
  }
  return steps
}

const hasKey = (obj: Record<string, unknown>, key: string): boolean =>
  Object.getOwnPropertyDescriptor(obj, key) !== void 0

const collectDeepKey = (node: unknown, key: string, acc: unknown[]): void => {
  if (typeof node !== 'object' || node === null) return
  if (Array.isArray(node)) {
    for (const item of node) collectDeepKey(item, key, acc)
    return
  }
  const obj = node as Record<string, unknown>
  if (hasKey(obj, key)) acc.push(obj[key])
  for (const val of Object.values(obj)) collectDeepKey(val, key, acc)
}

export const extractJsonPath = (
  data: unknown,
  path: string,
): { ok: true; values: unknown[] } | { ok: false; error: string } => {
  try {
    const steps = parsePathSteps(path)
    let current: unknown[] = [data]
    for (const step of steps) {
      const next: unknown[] = []
      for (const node of current) {
        if (step.kind === 'key') {
          if (
            typeof node === 'object' &&
            node !== null &&
            !Array.isArray(node) &&
            hasKey(node as Record<string, unknown>, step.key)
          ) {
            next.push((node as Record<string, unknown>)[step.key])
          }
        } else if (step.kind === 'index') {
          if (Array.isArray(node)) {
            const idx = step.index < 0 ? node.length + step.index : step.index
            if (idx >= 0 && idx < node.length) next.push(node[idx])
          }
        } else if (step.kind === 'wildcard') {
          if (Array.isArray(node)) next.push(...node)
          else if (typeof node === 'object' && node !== null) next.push(...Object.values(node))
        } else {
          collectDeepKey(node, step.key, next)
        }
      }
      current = next
    }
    return { ok: true, values: current }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) }
  }
}
