import { describe, expect, test } from 'bun:test'
import {
  jsonObjectsToRows,
  markdownToRows,
  parseDelimited,
  rowsToDelimited,
  rowsToJsonObjects,
  rowsToMarkdown,
} from '@/core/tableConvert'

describe('tableConvert', () => {
  test('parseDelimited handles quoted commas, doubled quotes, and CRLF', () => {
    const rows = parseDelimited('name,note\r\n"a,b","say ""hi"""\r\nc,d', ',')
    expect(rows).toEqual([
      ['name', 'note'],
      ['a,b', 'say "hi"'],
      ['c', 'd'],
    ])
  })

  test('rowsToMarkdown and markdownToRows roundtrip with alignment', () => {
    const rows = [
      ['key', 'val'],
      ['a', '1'],
    ]
    const md = rowsToMarkdown(rows, 'center')
    expect(md).toContain(':---:')
    expect(markdownToRows(md)).toEqual(rows)
  })

  test('rowsToJsonObjects and jsonObjectsToRows roundtrip tabular data', () => {
    const rows = [
      ['name', 'age'],
      ['romi', '3'],
    ]
    const json = rowsToJsonObjects(rows)
    expect(json).toEqual([{ name: 'romi', age: '3' }])
    expect(jsonObjectsToRows(json)).toEqual(rows)
    expect(rowsToDelimited(rows, '\t')).toBe('name\tage\nromi\t3')
  })
})
