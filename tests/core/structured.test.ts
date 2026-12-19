import { describe, expect, test } from 'bun:test'
import { convertStructured, parseStructured, stringifyStructured } from '@/core/structured'

describe('structured', () => {
  test('convertStructured converts between JSON, YAML, and TOML', () => {
    const json = '{"name":"romitool","port":5173}'
    const yamlRes = convertStructured(json, 'json', 'yaml')
    if (!yamlRes.ok) throw new Error('expected yaml output')
    const tomlRes = convertStructured(yamlRes.output, 'yaml', 'toml')
    if (!tomlRes.ok) throw new Error('expected toml output')
    const backRes = convertStructured(tomlRes.output, 'toml', 'json')
    if (!backRes.ok) throw new Error('expected json output')
    expect(JSON.parse(backRes.output)).toEqual({ name: 'romitool', port: 5173 })
  })

  test('convertStructured rejects empty input', () => {
    expect(convertStructured('   ', 'json', 'yaml').ok).toBe(false)
  })

  test('parseStructured and stringifyStructured report errors cleanly', () => {
    expect(parseStructured('{bad', 'json').ok).toBe(false)
    expect(stringifyStructured([1, 2, 3], 'toml').ok).toBe(false)
    const parsed = parseStructured('a: 1', 'yaml')
    expect(parsed.ok).toBe(true)
  })
})
