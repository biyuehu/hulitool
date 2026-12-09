export type TableAlign = 'left' | 'center' | 'right'

export const parseDelimited = (input: string, delimiter: string): string[][] => {
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let inQuotes = false
  for (let i = 0; i < input.length; i++) {
    const ch = input[i]
    if (inQuotes) {
      if (ch === '"' && input[i + 1] === '"') {
        cell += '"'
        i++
      } else if (ch === '"') {
        inQuotes = false
      } else {
        cell += ch
      }
    } else if (ch === '"') {
      inQuotes = true
    } else if (ch === delimiter) {
      row.push(cell)
      cell = ''
    } else if (ch === '\r' && input[i + 1] === '\n') {
      row.push(cell)
      rows.push(row)
      row = []
      cell = ''
      i++
    } else if (ch === '\n' || ch === '\r') {
      row.push(cell)
      rows.push(row)
      row = []
      cell = ''
    } else {
      cell += ch
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell)
    rows.push(row)
  }
  return rows.filter((r) => r.some((c) => c.length > 0))
}

const escapeDelimitedCell = (val: string, delimiter: string): string =>
  val.includes(delimiter) || val.includes('"') || val.includes('\n') ? `"${val.replace(/"/g, '""')}"` : val

export const rowsToDelimited = (rows: string[][], delimiter: string): string =>
  rows.map((r) => r.map((c) => escapeDelimitedCell(c, delimiter)).join(delimiter)).join('\n')

const alignMarker = (align: TableAlign): string => (align === 'center' ? ':---:' : align === 'right' ? '---:' : ':---')

export const rowsToMarkdown = (rows: string[][], align: TableAlign): string => {
  if (rows.length === 0) return ''
  const colCount = Math.max(...rows.map((r) => r.length))
  const padRow = (r: string[]): string[] =>
    Array.from({ length: colCount }, (_, idx) => (r[idx] ?? '').replace(/\|/g, '\\|'))
  const header = `| ${padRow(rows[0]).join(' | ')} |`
  const sep = `| ${Array.from({ length: colCount }, () => alignMarker(align)).join(' | ')} |`
  const body = rows.slice(1).map((r) => `| ${padRow(r).join(' | ')} |`)
  return [header, sep, ...body].join('\n')
}

export const markdownToRows = (md: string): string[][] => {
  const lines = md
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.startsWith('|') && l.endsWith('|'))
  if (lines.length < 2) return []
  const splitLine = (line: string): string[] =>
    line
      .slice(1, -1)
      .split('|')
      .map((c) => c.trim().replace(/\\\|/g, '|'))
  const isSeparator = (cells: string[]): boolean => cells.every((c) => /^:?-{3,}:?$/.test(c))
  const header = splitLine(lines[0])
  const second = splitLine(lines[1])
  const bodyLines = isSeparator(second) ? lines.slice(2) : lines.slice(1)
  return [header, ...bodyLines.map(splitLine)]
}

export const rowsToJsonObjects = (rows: string[][]): Record<string, string>[] => {
  if (rows.length < 2) return []
  const headers = rows[0]
  return rows.slice(1).map((r) => {
    const obj: Record<string, string> = {}
    for (let i = 0; i < headers.length; i++) obj[headers[i] || `col_${i + 1}`] = r[i] ?? ''
    return obj
  })
}

export const jsonObjectsToRows = (data: unknown): string[][] => {
  if (!Array.isArray(data) || data.length === 0) throw new Error('JSON 必须是非空对象数组')
  const headers: string[] = []
  for (const item of data) {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) throw new Error('数组元素必须为对象')
    for (const key of Object.keys(item)) {
      if (!headers.includes(key)) headers.push(key)
    }
  }
  const rows = data.map((item) => {
    const record = item as Record<string, unknown>
    return headers.map((h) => {
      const val = record[h]
      if (val === void 0 || val === null) return ''
      return typeof val === 'object' ? JSON.stringify(val) : String(val)
    })
  })
  return [headers, ...rows]
}
