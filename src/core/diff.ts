export type DiffLineType = 'equal' | 'add' | 'remove'

export interface DiffLine {
  type: DiffLineType
  text: string
  leftLine: number | null
  rightLine: number | null
}

export interface DiffSummary {
  added: number
  removed: number
  unchanged: number
}

const normalizeLine = (line: string, ignoreWhitespace: boolean): string => (ignoreWhitespace ? line.trim() : line)

export const diffLines = (left: string, right: string, ignoreWhitespace: boolean): DiffLine[] => {
  const a = left.split(/\r?\n/)
  const b = right.split(/\r?\n/)
  const m = a.length
  const n = b.length
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array<number>(n + 1).fill(0))
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      dp[i][j] =
        normalizeLine(a[i], ignoreWhitespace) === normalizeLine(b[j], ignoreWhitespace)
          ? dp[i + 1][j + 1] + 1
          : Math.max(dp[i + 1][j], dp[i][j + 1])
    }
  }
  const result: DiffLine[] = []
  let i = 0
  let j = 0
  while (i < m && j < n) {
    if (normalizeLine(a[i], ignoreWhitespace) === normalizeLine(b[j], ignoreWhitespace)) {
      result.push({ type: 'equal', text: b[j], leftLine: i + 1, rightLine: j + 1 })
      i++
      j++
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      result.push({ type: 'remove', text: a[i], leftLine: i + 1, rightLine: null })
      i++
    } else {
      result.push({ type: 'add', text: b[j], leftLine: null, rightLine: j + 1 })
      j++
    }
  }
  while (i < m) {
    result.push({ type: 'remove', text: a[i], leftLine: i + 1, rightLine: null })
    i++
  }
  while (j < n) {
    result.push({ type: 'add', text: b[j], leftLine: null, rightLine: j + 1 })
    j++
  }
  return result
}

export const summarizeDiff = (lines: DiffLine[]): DiffSummary => {
  let added = 0
  let removed = 0
  let unchanged = 0
  for (const line of lines) {
    if (line.type === 'add') added++
    else if (line.type === 'remove') removed++
    else unchanged++
  }
  return { added, removed, unchanged }
}
