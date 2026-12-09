import { describe, expect, test } from 'bun:test'
import { convertStructured, extractJsonPath } from '@/core/structured'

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

  test('extractJsonPath resolves keys, wildcards, indices, and deep scan', () => {
    const data = {
      users: [
        { id: 1, name: 'a' },
        { id: 2, name: 'b' },
      ],
      meta: { id: 9 },
    }
    expect(extractJsonPath(data, '$.users[1].name')).toEqual({ ok: true, values: ['b'] })
    expect(extractJsonPath(data, '$.users[*].id')).toEqual({ ok: true, values: [1, 2] })
    expect(extractJsonPath(data, '$..id')).toEqual({ ok: true, values: [1, 2, 9] })
  })

  test('extractJsonPath rejects malformed paths', () => {
    expect(extractJsonPath({}, 'users.id').ok).toBe(false)
    expect(extractJsonPath({}, '$.users[0').ok).toBe(false)
  })
})
