import { describe, expect, test } from 'bun:test'
import { convertStructured } from '@/core/structured'

describe('structured', () => {
  test('convertStructured converts between JSON, YAML, and TOML', () => {
    const json = '{"name":"foxtool","port":5173}'
    const yamlRes = convertStructured(json, 'json', 'yaml')
    if (!yamlRes.ok) throw new Error('expected yaml output')
    const tomlRes = convertStructured(yamlRes.output, 'yaml', 'toml')
    if (!tomlRes.ok) throw new Error('expected toml output')
    const backRes = convertStructured(tomlRes.output, 'toml', 'json')
    if (!backRes.ok) throw new Error('expected json output')
    expect(JSON.parse(backRes.output)).toEqual({ name: 'foxtool', port: 5173 })
  })

  test('convertStructured rejects empty input', () => {
    expect(convertStructured('   ', 'json', 'yaml').ok).toBe(false)
  })
})
