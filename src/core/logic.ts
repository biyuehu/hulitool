export const MAX_LOGIC_VARS = 8

export type BinaryLogicOp = 'and' | 'or' | 'xor' | 'nand' | 'nor' | 'xnor' | 'imp' | 'revImp' | 'nimp' | 'iff'

export type LogicExpr =
  | { kind: 'const'; value: boolean }
  | { kind: 'var'; name: string }
  | { kind: 'not'; expr: LogicExpr }
  | { kind: 'binary'; op: BinaryLogicOp; left: LogicExpr; right: LogicExpr }

export type FormulaKind = 'tautology' | 'contradiction' | 'contingent'

export interface TruthRow {
  assignment: Record<string, boolean>
  result: boolean
}

export interface LogicAnalysis {
  variables: string[]
  rows: TruthRow[]
  kind: FormulaKind
  satisfiable: boolean
  pdnf: string
  pcnf: string
  minterms: number[]
  maxterms: number[]
}

export interface FormulaComparison {
  variables: string[]
  equivalent: boolean
  equivalenceCounterexample?: Record<string, boolean>
  entails: boolean
  entailmentCounterexample?: Record<string, boolean>
  reverseEntails: boolean
  reverseEntailmentCounterexample?: Record<string, boolean>
}

export type LogicParseResult = { ok: true; expr: LogicExpr } | { ok: false; error: string }
export type LogicAnalysisResult = { ok: true; analysis: LogicAnalysis } | { ok: false; error: string }
export type FormulaComparisonResult = { ok: true; comparison: FormulaComparison } | { ok: false; error: string }

type TokenKind =
  | 'lparen'
  | 'rparen'
  | 'not'
  | 'and'
  | 'or'
  | 'xor'
  | 'nand'
  | 'nor'
  | 'xnor'
  | 'imp'
  | 'revImp'
  | 'nimp'
  | 'iff'
  | 'const'
  | 'var'

interface Token {
  kind: TokenKind
  pos: number
  text: string
  boolVal?: boolean
}

const isIdentStart = (ch: string): boolean => /[A-Za-z_]/.test(ch)
const isIdentChar = (ch: string): boolean => /[A-Za-z0-9_]/.test(ch)

const tokenize = (input: string): { ok: true; tokens: Token[] } | { ok: false; error: string } => {
  const tokens: Token[] = []
  let i = 0
  while (i < input.length) {
    const ch = input[i]
    if (/\s/.test(ch)) {
      i++
      continue
    }
    if (ch === '(' || ch === '（') {
      tokens.push({ kind: 'lparen', pos: i, text: '(' })
      i++
    } else if (ch === ')' || ch === '）') {
      tokens.push({ kind: 'rparen', pos: i, text: ')' })
      i++
    } else if (ch === '!' && input[i + 1] === '&') {
      tokens.push({ kind: 'nand', pos: i, text: '!&' })
      i += 2
    } else if (ch === '!' && input[i + 1] === '|') {
      tokens.push({ kind: 'nor', pos: i, text: '!|' })
      i += 2
    } else if (ch === '!' && input[i + 1] === '^') {
      tokens.push({ kind: 'xnor', pos: i, text: '!^' })
      i += 2
    } else if (ch === '¬' || ch === '!' || ch === '~') {
      tokens.push({ kind: 'not', pos: i, text: ch })
      i++
    } else if (ch === '↑') {
      tokens.push({ kind: 'nand', pos: i, text: ch })
      i++
    } else if (ch === '↓') {
      tokens.push({ kind: 'nor', pos: i, text: ch })
      i++
    } else if (ch === '⊙') {
      tokens.push({ kind: 'xnor', pos: i, text: ch })
      i++
    } else if (ch === '↚' || ch === '↛') {
      tokens.push({ kind: 'nimp', pos: i, text: ch })
      i++
    } else if (ch === '←') {
      tokens.push({ kind: 'revImp', pos: i, text: ch })
      i++
    } else if (ch === '∧' || ch === '·') {
      tokens.push({ kind: 'and', pos: i, text: ch })
      i++
    } else if (ch === '&') {
      const step = input[i + 1] === '&' ? 2 : 1
      tokens.push({ kind: 'and', pos: i, text: input.slice(i, i + step) })
      i += step
    } else if (ch === '∨' || ch === '+') {
      tokens.push({ kind: 'or', pos: i, text: ch })
      i++
    } else if (ch === '|') {
      const step = input[i + 1] === '|' ? 2 : 1
      tokens.push({ kind: 'or', pos: i, text: input.slice(i, i + step) })
      i += step
    } else if (ch === '⊕' || ch === '^') {
      tokens.push({ kind: 'xor', pos: i, text: ch })
      i++
    } else if (ch === '→' || ch === '⇒') {
      tokens.push({ kind: 'imp', pos: i, text: ch })
      i++
    } else if ((ch === '-' || ch === '=') && input[i + 1] === '>') {
      tokens.push({ kind: 'imp', pos: i, text: input.slice(i, i + 2) })
      i += 2
    } else if (ch === '↔' || ch === '⇔' || ch === '≡') {
      tokens.push({ kind: 'iff', pos: i, text: ch })
      i++
    } else if (ch === '<' && (input[i + 1] === '-' || input[i + 1] === '=') && input[i + 2] === '>') {
      tokens.push({ kind: 'iff', pos: i, text: input.slice(i, i + 3) })
      i += 3
    } else if (ch === '<' && (input[i + 1] === '-' || input[i + 1] === '=')) {
      tokens.push({ kind: 'revImp', pos: i, text: input.slice(i, i + 2) })
      i += 2
    } else if (ch === '1' || ch === '⊤') {
      tokens.push({ kind: 'const', pos: i, text: ch, boolVal: true })
      i++
    } else if (ch === '0' || ch === '⊥') {
      tokens.push({ kind: 'const', pos: i, text: ch, boolVal: false })
      i++
    } else if (isIdentStart(ch)) {
      const start = i
      while (i < input.length && isIdentChar(input[i])) i++
      const word = input.slice(start, i)
      const upper = word.toUpperCase()
      if (word === 'T' || upper === 'TRUE') tokens.push({ kind: 'const', pos: start, text: word, boolVal: true })
      else if (word === 'F' || upper === 'FALSE') tokens.push({ kind: 'const', pos: start, text: word, boolVal: false })
      else if (upper === 'NOT') tokens.push({ kind: 'not', pos: start, text: word })
      else if (upper === 'AND') tokens.push({ kind: 'and', pos: start, text: word })
      else if (upper === 'OR') tokens.push({ kind: 'or', pos: start, text: word })
      else if (upper === 'XOR') tokens.push({ kind: 'xor', pos: start, text: word })
      else if (upper === 'NAND') tokens.push({ kind: 'nand', pos: start, text: word })
      else if (upper === 'NOR') tokens.push({ kind: 'nor', pos: start, text: word })
      else if (upper === 'XNOR') tokens.push({ kind: 'xnor', pos: start, text: word })
      else if (upper === 'IMP' || upper === 'IMPLIES') tokens.push({ kind: 'imp', pos: start, text: word })
      else if (upper === 'IFF') tokens.push({ kind: 'iff', pos: start, text: word })
      else tokens.push({ kind: 'var', pos: start, text: word })
    } else {
      return { ok: false, error: `位置 ${i + 1} 存在非法字符 "${ch}"` }
    }
  }
  return { ok: true, tokens }
}

class Parser {
  private readonly tokens: readonly Token[]
  private index = 0

  public constructor(tokens: readonly Token[]) {
    this.tokens = tokens
  }

  public parse(): LogicParseResult {
    if (this.tokens.length === 0) return { ok: false, error: '公式不能为空' }
    const expr = this.parseIff()
    if (!expr.ok) return expr
    const trailing = this.peek()
    return trailing ? { ok: false, error: `位置 ${trailing.pos + 1} 存在多余符号 "${trailing.text}"` } : expr
  }

  private peek(): Token | undefined {
    return this.tokens[this.index]
  }

  private consume(): Token | undefined {
    return this.tokens[this.index++]
  }

  private parseIff(): LogicParseResult {
    let left = this.parseImp()
    if (!left.ok) return left
    for (let tok = this.peek(); tok !== void 0 && (tok.kind === 'iff' || tok.kind === 'xnor'); tok = this.peek()) {
      this.consume()
      const right = this.parseImp()
      if (!right.ok) return right
      left = { ok: true, expr: { kind: 'binary', op: tok.kind, left: left.expr, right: right.expr } }
    }
    return left
  }

  private parseImp(): LogicParseResult {
    const left = this.parseXor()
    if (!left.ok) return left
    const tok = this.peek()
    if (tok === void 0 || (tok.kind !== 'imp' && tok.kind !== 'revImp' && tok.kind !== 'nimp')) return left
    this.consume()
    const right = this.parseImp()
    return right.ok ? { ok: true, expr: { kind: 'binary', op: tok.kind, left: left.expr, right: right.expr } } : right
  }

  private parseXor(): LogicParseResult {
    let left = this.parseOr()
    if (!left.ok) return left
    for (let tok = this.peek(); tok !== void 0 && tok.kind === 'xor'; tok = this.peek()) {
      this.consume()
      const right = this.parseOr()
      if (!right.ok) return right
      left = { ok: true, expr: { kind: 'binary', op: 'xor', left: left.expr, right: right.expr } }
    }
    return left
  }

  private parseOr(): LogicParseResult {
    let left = this.parseAnd()
    if (!left.ok) return left
    for (let tok = this.peek(); tok !== void 0 && (tok.kind === 'or' || tok.kind === 'nor'); tok = this.peek()) {
      this.consume()
      const right = this.parseAnd()
      if (!right.ok) return right
      left = { ok: true, expr: { kind: 'binary', op: tok.kind, left: left.expr, right: right.expr } }
    }
    return left
  }

  private parseAnd(): LogicParseResult {
    let left = this.parseNot()
    if (!left.ok) return left
    for (let tok = this.peek(); tok !== void 0 && (tok.kind === 'and' || tok.kind === 'nand'); tok = this.peek()) {
      this.consume()
      const right = this.parseNot()
      if (!right.ok) return right
      left = { ok: true, expr: { kind: 'binary', op: tok.kind, left: left.expr, right: right.expr } }
    }
    return left
  }

  private parseNot(): LogicParseResult {
    const tok = this.peek()
    if (tok === void 0 || tok.kind !== 'not') return this.parseAtom()
    this.consume()
    const inner = this.parseNot()
    return inner.ok ? { ok: true, expr: { kind: 'not', expr: inner.expr } } : inner
  }

  private parseAtom(): LogicParseResult {
    const tok = this.consume()
    if (tok === void 0) return { ok: false, error: '公式在末尾意外结束，缺少操作数' }
    if (tok.kind === 'const') return { ok: true, expr: { kind: 'const', value: tok.boolVal ?? false } }
    if (tok.kind === 'var') return { ok: true, expr: { kind: 'var', name: tok.text } }
    if (tok.kind === 'lparen') {
      const inner = this.parseIff()
      if (!inner.ok) return inner
      const close = this.consume()
      if (close === void 0 || close.kind !== 'rparen')
        return { ok: false, error: `位置 ${tok.pos + 1} 的左括号缺少匹配的右括号` }
      return inner
    }
    return { ok: false, error: `位置 ${tok.pos + 1} 出现意外符号 "${tok.text}"` }
  }
}

export const parseLogicFormula = (input: string): LogicParseResult => {
  const lexed = tokenize(input)
  return lexed.ok ? new Parser(lexed.tokens).parse() : lexed
}

export const collectVariables = (expr: LogicExpr): string[] => {
  const names = new Set<string>()
  const walk = (node: LogicExpr): void => {
    if (node.kind === 'var') names.add(node.name)
    else if (node.kind === 'not') walk(node.expr)
    else if (node.kind === 'binary') {
      walk(node.left)
      walk(node.right)
    }
  }
  walk(expr)
  return Array.from(names).sort((a, b) => a.localeCompare(b))
}

export const evaluateLogic = (expr: LogicExpr, env: Readonly<Record<string, boolean>>): boolean => {
  if (expr.kind === 'const') return expr.value
  if (expr.kind === 'var') return env[expr.name] ?? false
  if (expr.kind === 'not') return !evaluateLogic(expr.expr, env)
  const l = evaluateLogic(expr.left, env)
  const r = evaluateLogic(expr.right, env)
  return expr.op === 'and'
    ? l && r
    : expr.op === 'nand'
      ? !(l && r)
      : expr.op === 'or'
        ? l || r
        : expr.op === 'nor'
          ? !(l || r)
          : expr.op === 'xor'
            ? l !== r
            : expr.op === 'xnor' || expr.op === 'iff'
              ? l === r
              : expr.op === 'imp'
                ? !l || r
                : expr.op === 'revImp'
                  ? l || !r
                  : l && !r
}

const ASCII_TOKEN_REPLACEMENTS: ReadonlyArray<readonly [string, string]> = [
  ['<->', '↔'],
  ['<=>', '↔'],
  ['<¬', '←'],
  ['←>', '↔'],
  ['&&', '∧'],
  ['||', '∨'],
  ['->', '→'],
  ['=>', '→'],
  ['<-', '←'],
  ['<=', '←'],
  ['!&', '↑'],
  ['!|', '↓'],
  ['!^', '⊙'],
  ['¬&', '↑'],
  ['¬|', '↓'],
  ['¬^', '⊙'],
  ['~', '¬'],
  ['!', '¬'],
  ['&', '∧'],
  ['|', '∨'],
  ['^', '⊕'],
  ['1', '⊤'],
  ['0', '⊥'],
]

const isWordChar = (ch: string | undefined): boolean => ch !== void 0 && /[A-Za-z0-9_]/.test(ch)

export const normalizeAsciiLogicInput = (raw: string, cursorPos?: number | null): { text: string; cursor: number } => {
  const safeCursor =
    cursorPos === void 0 || cursorPos === null ? raw.length : Math.max(0, Math.min(cursorPos, raw.length))
  let out = ''
  let nextCursor = safeCursor
  let i = 0
  while (i < raw.length) {
    let matched = false
    for (const [pattern, replacement] of ASCII_TOKEN_REPLACEMENTS) {
      if (!raw.startsWith(pattern, i)) continue
      if (pattern === '0' || pattern === '1') {
        const prev = i > 0 ? raw[i - 1] : void 0
        const next = raw[i + 1]
        if (isWordChar(prev) || isWordChar(next)) continue
      }
      out += replacement
      const end = i + pattern.length
      if (safeCursor >= end) nextCursor += replacement.length - pattern.length
      else if (safeCursor > i) nextCursor = out.length
      i = end
      matched = true
      break
    }
    if (!matched) {
      out += raw[i]
      i++
    }
  }
  return { text: out, cursor: nextCursor }
}

const buildAssignment = (variables: readonly string[], mask: number): Record<string, boolean> => {
  const env: Record<string, boolean> = {}
  const n = variables.length
  for (let i = 0; i < n; i++) env[variables[i]] = Boolean((mask >> (n - 1 - i)) & 1)
  return env
}

const formatMinterm = (variables: readonly string[], env: Readonly<Record<string, boolean>>): string => {
  const literals = variables.map((v) => (env[v] ? v : `¬${v}`))
  return literals.length > 1 ? `(${literals.join(' ∧ ')})` : (literals[0] ?? '⊤')
}

const formatMaxterm = (variables: readonly string[], env: Readonly<Record<string, boolean>>): string => {
  const literals = variables.map((v) => (env[v] ? `¬${v}` : v))
  return literals.length > 1 ? `(${literals.join(' ∨ ')})` : (literals[0] ?? '⊥')
}

export const analyzeFormula = (formula: string, maxVars: number): LogicAnalysisResult => {
  const parsed = parseLogicFormula(formula)
  if (!parsed.ok) return parsed
  const variables = collectVariables(parsed.expr)
  if (variables.length > maxVars) return { ok: false, error: `变元数量（${variables.length}）超过上限 ${maxVars}` }
  const total = 1 << variables.length
  const rows: TruthRow[] = []
  const minterms: number[] = []
  const maxterms: number[] = []
  for (let mask = 0; mask < total; mask++) {
    const assignment = buildAssignment(variables, mask)
    const result = evaluateLogic(parsed.expr, assignment)
    rows.push({ assignment, result })
    if (result) minterms.push(mask)
    else maxterms.push(mask)
  }
  const kind: FormulaKind =
    minterms.length === total ? 'tautology' : minterms.length === 0 ? 'contradiction' : 'contingent'
  const pdnf =
    variables.length === 0
      ? minterms.length > 0
        ? '⊤'
        : '⊥'
      : minterms.length === 0
        ? '⊥'
        : minterms.map((m) => formatMinterm(variables, rows[m].assignment)).join(' ∨ ')
  const pcnf =
    variables.length === 0
      ? maxterms.length === 0
        ? '⊤'
        : '⊥'
      : maxterms.length === 0
        ? '⊤'
        : maxterms.map((m) => formatMaxterm(variables, rows[m].assignment)).join(' ∧ ')
  return {
    ok: true,
    analysis: { variables, rows, kind, satisfiable: minterms.length > 0, pdnf, pcnf, minterms, maxterms },
  }
}

export const compareFormulas = (formulaA: string, formulaB: string, maxVars: number): FormulaComparisonResult => {
  const parsedA = parseLogicFormula(formulaA)
  if (!parsedA.ok) return { ok: false, error: `式 A 语法错误：${parsedA.error}` }
  const parsedB = parseLogicFormula(formulaB)
  if (!parsedB.ok) return { ok: false, error: `式 B 语法错误：${parsedB.error}` }
  const variables = Array.from(new Set([...collectVariables(parsedA.expr), ...collectVariables(parsedB.expr)])).sort(
    (a, b) => a.localeCompare(b),
  )
  if (variables.length > maxVars) return { ok: false, error: `联合变元数量（${variables.length}）超过上限 ${maxVars}` }
  const total = 1 << variables.length
  let equivalenceCounterexample: Record<string, boolean> | undefined = void 0
  let entailmentCounterexample: Record<string, boolean> | undefined = void 0
  let reverseEntailmentCounterexample: Record<string, boolean> | undefined = void 0
  for (let mask = 0; mask < total; mask++) {
    const env = buildAssignment(variables, mask)
    const valA = evaluateLogic(parsedA.expr, env)
    const valB = evaluateLogic(parsedB.expr, env)
    if (!equivalenceCounterexample && valA !== valB) equivalenceCounterexample = env
    if (!entailmentCounterexample && valA && !valB) entailmentCounterexample = env
    if (!reverseEntailmentCounterexample && valB && !valA) reverseEntailmentCounterexample = env
  }
  return {
    ok: true,
    comparison: {
      variables,
      equivalent: equivalenceCounterexample === void 0,
      equivalenceCounterexample,
      entails: entailmentCounterexample === void 0,
      entailmentCounterexample,
      reverseEntails: reverseEntailmentCounterexample === void 0,
      reverseEntailmentCounterexample,
    },
  }
}
