export type TypeNode =
  | { kind: 'zero' }
  | { kind: 'unit' }
  | { kind: 'var'; name: string }
  | { kind: 'con'; name: string; args: TypeNode[] }
  | { kind: 'prod'; items: TypeNode[] }
  | { kind: 'sum'; items: TypeNode[] }
  | { kind: 'arrow'; from: TypeNode; to: TypeNode }

export interface AdtConstructor {
  name: string
  fields: TypeNode[]
}

export interface AdtDefinition {
  name: string
  params: string[]
  constructors: AdtConstructor[]
}

export type Variance = 'covariant' | 'contravariant' | 'invariant' | 'phantom'

export interface ParamVarianceInfo {
  param: string
  variance: Variance
  fmapClauses?: string[]
}

export interface ConstructorBreakdown {
  name: string
  arity: number
  fields: string[]
  productFormula: string
  recursivePositions: number[]
}

export type CardinalityResult = { kind: 'finite'; count: bigint } | { kind: 'countable_infinite' }

export interface AdtAnalysis {
  definition: AdtDefinition
  kindSignature: string
  modernKindSignature: string
  isRecursive: boolean
  constructors: ConstructorBreakdown[]
  algebraFormula: string
  patternFunctor?: {
    name: string
    params: string[]
    definitionText: string
  }
  variances: ParamVarianceInfo[]
  cardinality: CardinalityResult
  inhabitants: string[]
  inhabitantsTruncated: boolean
}

export interface IsomorphismCheckResult {
  leftNormalized: string
  rightNormalized: string
  isomorphic: boolean
  appliedLaws: string[]
  witnessTo: string
  witnessFrom: string
}

export type ParseTypeResult = { ok: true; node: TypeNode } | { ok: false; error: string }
export type ParseAdtResult = { ok: true; def: AdtDefinition } | { ok: false; error: string }

interface Token {
  kind: 'ident' | 'lparen' | 'rparen' | 'pipe' | 'eq' | 'plus' | 'star' | 'comma' | 'arrow' | 'zero' | 'one'
  text: string
  pos: number
}

const tokenizeType = (input: string): { ok: true; tokens: Token[] } | { ok: false; error: string } => {
  const tokens: Token[] = []
  let i = 0
  while (i < input.length) {
    const ch = input[i]
    if (/\s/.test(ch)) {
      i++
      continue
    }
    if (ch === '(') {
      tokens.push({ kind: 'lparen', text: '(', pos: i })
      i++
    } else if (ch === ')') {
      tokens.push({ kind: 'rparen', text: ')', pos: i })
      i++
    } else if (ch === '|') {
      tokens.push({ kind: 'pipe', text: '|', pos: i })
      i++
    } else if (ch === '=') {
      tokens.push({ kind: 'eq', text: '=', pos: i })
      i++
    } else if (ch === '+') {
      tokens.push({ kind: 'plus', text: '+', pos: i })
      i++
    } else if (ch === '*' || ch === '×') {
      tokens.push({ kind: 'star', text: ch, pos: i })
      i++
    } else if (ch === ',') {
      tokens.push({ kind: 'comma', text: ',', pos: i })
      i++
    } else if ((ch === '-' && input[i + 1] === '>') || ch === '→') {
      const step = ch === '-' ? 2 : 1
      tokens.push({ kind: 'arrow', text: '->', pos: i })
      i += step
    } else if (ch === '0' || ch === '⊥') {
      tokens.push({ kind: 'zero', text: ch, pos: i })
      i++
    } else if (ch === '1' || ch === '⊤') {
      tokens.push({ kind: 'one', text: ch, pos: i })
      i++
    } else if (/[A-Za-z_]/.test(ch)) {
      const start = i
      while (i < input.length && /[A-Za-z0-9_']/.test(input[i])) i++
      tokens.push({ kind: 'ident', text: input.slice(start, i), pos: start })
    } else {
      return { ok: false, error: `位置 ${i + 1} 存在无法识别的符号 "${ch}"` }
    }
  }
  return { ok: true, tokens }
}

const isTypeVarName = (name: string): boolean => /^[a-z_]/.test(name)

class TypeParser {
  private idx = 0

  constructor(private readonly tokens: Token[]) {}

  peek(): Token | undefined {
    return this.tokens[this.idx]
  }

  consume(): Token {
    return this.tokens[this.idx++]
  }

  atEnd(): boolean {
    return this.idx >= this.tokens.length
  }

  parseArrow(): TypeNode {
    const left = this.parseSum()
    const next = this.peek()
    if (next?.kind === 'arrow') {
      this.consume()
      const right = this.parseArrow()
      return { kind: 'arrow', from: left, to: right }
    }
    return left
  }

  parseSum(): TypeNode {
    const items: TypeNode[] = [this.parseProd()]
    while (this.peek()?.kind === 'plus') {
      this.consume()
      items.push(this.parseProd())
    }
    return items.length === 1 ? items[0] : { kind: 'sum', items }
  }

  parseProd(): TypeNode {
    const items: TypeNode[] = [this.parseApp()]
    while (this.peek()?.kind === 'star') {
      this.consume()
      items.push(this.parseApp())
    }
    return items.length === 1 ? items[0] : { kind: 'prod', items }
  }

  parseApp(): TypeNode {
    const head = this.parseAtom()
    if (head.kind !== 'con') return head
    const args: TypeNode[] = []
    while (!this.atEnd() && this.canStartAtom(this.peek())) {
      args.push(this.parseAtom())
    }
    return args.length === 0 ? head : { kind: 'con', name: head.name, args }
  }

  canStartAtom(tok: Token | undefined): boolean {
    if (!tok) return false
    return tok.kind === 'ident' || tok.kind === 'lparen' || tok.kind === 'zero' || tok.kind === 'one'
  }

  parseAtom(): TypeNode {
    const tok = this.peek()
    if (!tok) throw new Error('类型表达式意外结束')
    if (tok.kind === 'zero') {
      this.consume()
      return { kind: 'zero' }
    }
    if (tok.kind === 'one') {
      this.consume()
      return { kind: 'unit' }
    }
    if (tok.kind === 'ident') {
      this.consume()
      if (tok.text === 'Void') return { kind: 'zero' }
      if (tok.text === 'Unit') return { kind: 'unit' }
      if (isTypeVarName(tok.text)) return { kind: 'var', name: tok.text }
      return { kind: 'con', name: tok.text, args: [] }
    }
    if (tok.kind === 'lparen') {
      this.consume()
      if (this.peek()?.kind === 'rparen') {
        this.consume()
        return { kind: 'unit' }
      }
      const first = this.parseArrow()
      if (this.peek()?.kind === 'comma') {
        const items: TypeNode[] = [first]
        while (this.peek()?.kind === 'comma') {
          this.consume()
          items.push(this.parseArrow())
        }
        if (this.peek()?.kind !== 'rparen') throw new Error('元组类型缺少右括号 ")"')
        this.consume()
        return { kind: 'prod', items }
      }
      if (this.peek()?.kind !== 'rparen') throw new Error('分组类型缺少右括号 ")"')
      this.consume()
      return first
    }
    throw new Error(`位置 ${tok.pos + 1} 处意外的符号 "${tok.text}"`)
  }
}

export const parseTypeExpr = (input: string): ParseTypeResult => {
  const trimmed = input.trim()
  if (!trimmed) return { ok: false, error: '类型表达式不能为空' }
  const lexed = tokenizeType(trimmed)
  if (!lexed.ok) return lexed
  try {
    const parser = new TypeParser(lexed.tokens)
    const node = parser.parseArrow()
    if (!parser.atEnd()) {
      const extra = parser.peek()
      return { ok: false, error: `位置 ${(extra?.pos ?? 0) + 1} 处存在多余符号 "${extra?.text ?? ''}"` }
    }
    return { ok: true, node }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : '类型解析失败' }
  }
}

export const parseAdtDefinition = (input: string): ParseAdtResult => {
  const trimmed = input.trim()
  if (!trimmed) return { ok: false, error: 'ADT 定义不能为空' }
  const lexed = tokenizeType(trimmed)
  if (!lexed.ok) return lexed
  const tokens = lexed.tokens
  let idx = 0
  if (tokens[idx]?.kind === 'ident' && (tokens[idx].text === 'data' || tokens[idx].text === 'type')) {
    idx++
  }
  const typeHead = tokens[idx]
  if (typeHead?.kind !== 'ident' || isTypeVarName(typeHead.text)) {
    return { ok: false, error: 'ADT 类型名必须以大写字母开头（例如 Maybe、Either、Tree）' }
  }
  idx++
  const params: string[] = []
  while (idx < tokens.length && tokens[idx].kind === 'ident') {
    const p = tokens[idx].text
    if (!isTypeVarName(p)) {
      return { ok: false, error: `类型参数 "${p}" 必须以小写字母开头` }
    }
    if (params.includes(p)) {
      return { ok: false, error: `类型参数 "${p}" 重复声明` }
    }
    params.push(p)
    idx++
  }
  if (tokens[idx]?.kind !== 'eq') {
    return { ok: false, error: 'ADT 定义缺少 "=" 分隔符' }
  }
  idx++
  const restTokens = tokens.slice(idx)
  if (restTokens.length === 0) {
    return { ok: false, error: 'ADT 至少需要一个构造器（若为空类型请写 Void）' }
  }
  const branches: Token[][] = [[]]
  let depth = 0
  for (const tok of restTokens) {
    if (tok.kind === 'lparen') depth++
    else if (tok.kind === 'rparen') depth--
    if (tok.kind === 'pipe' && depth === 0) {
      branches.push([])
    } else {
      branches[branches.length - 1].push(tok)
    }
  }
  const constructors: AdtConstructor[] = []
  for (const branch of branches) {
    if (branch.length === 0) {
      return { ok: false, error: '存在空的 "|" 构造器分支' }
    }
    const conTok = branch[0]
    if (conTok.kind !== 'ident' || isTypeVarName(conTok.text)) {
      return { ok: false, error: `构造器 "${conTok.text}" 必须以大写字母开头` }
    }
    const fieldTokens = branch.slice(1)
    const fields: TypeNode[] = []
    try {
      const parser = new TypeParser(fieldTokens)
      while (!parser.atEnd()) {
        fields.push(parser.parseAtom())
      }
    } catch (err) {
      return {
        ok: false,
        error: `构造器 ${conTok.text} 字段解析失败：${err instanceof Error ? err.message : '语法错误'}`,
      }
    }
    constructors.push({ name: conTok.text, fields })
  }
  return {
    ok: true,
    def: { name: typeHead.text, params, constructors },
  }
}
export const formatTypeNode = (node: TypeNode): string => {
  switch (node.kind) {
    case 'zero':
      return '0'
    case 'unit':
      return '1'
    case 'var':
      return node.name
    case 'con':
      if (node.args.length === 0) return node.name
      return `${node.name} ${node.args.map((a) => (needsParens(a, 'app') ? `(${formatTypeNode(a)})` : formatTypeNode(a))).join(' ')}`
    case 'prod':
      return node.items.map((x) => (needsParens(x, 'prod') ? `(${formatTypeNode(x)})` : formatTypeNode(x))).join(' × ')
    case 'sum':
      return node.items.map((x) => (needsParens(x, 'sum') ? `(${formatTypeNode(x)})` : formatTypeNode(x))).join(' + ')
    case 'arrow': {
      const lhs = needsParens(node.from, 'arrowLeft') ? `(${formatTypeNode(node.from)})` : formatTypeNode(node.from)
      return `${lhs} → ${formatTypeNode(node.to)}`
    }
  }
}

const needsParens = (node: TypeNode, ctx: 'app' | 'prod' | 'sum' | 'arrowLeft'): boolean => {
  if (node.kind === 'zero' || node.kind === 'unit' || node.kind === 'var') return false
  if (node.kind === 'con') return ctx === 'app' && node.args.length > 0
  if (node.kind === 'prod') return ctx === 'app'
  if (node.kind === 'sum') return ctx === 'app' || ctx === 'prod'
  if (node.kind === 'arrow') return true
  return false
}

const isSelfRecursiveCall = (node: TypeNode, def: AdtDefinition): boolean => {
  if (node.kind !== 'con' || node.name !== def.name || node.args.length !== def.params.length) return false
  return node.args.every((arg, i) => arg.kind === 'var' && arg.name === def.params[i])
}

const nodeContainsSelf = (node: TypeNode, defName: string): boolean => {
  switch (node.kind) {
    case 'zero':
    case 'unit':
    case 'var':
      return false
    case 'con':
      return node.name === defName || node.args.some((a) => nodeContainsSelf(a, defName))
    case 'prod':
    case 'sum':
      return node.items.some((x) => nodeContainsSelf(x, defName))
    case 'arrow':
      return nodeContainsSelf(node.from, defName) || nodeContainsSelf(node.to, defName)
  }
}

const replaceSelfWithVar = (node: TypeNode, def: AdtDefinition, fixVar: string): TypeNode => {
  if (isSelfRecursiveCall(node, def)) return { kind: 'var', name: fixVar }
  switch (node.kind) {
    case 'zero':
    case 'unit':
    case 'var':
      return node
    case 'con':
      return { kind: 'con', name: node.name, args: node.args.map((a) => replaceSelfWithVar(a, def, fixVar)) }
    case 'prod':
      return { kind: 'prod', items: node.items.map((x) => replaceSelfWithVar(x, def, fixVar)) }
    case 'sum':
      return { kind: 'sum', items: node.items.map((x) => replaceSelfWithVar(x, def, fixVar)) }
    case 'arrow':
      return {
        kind: 'arrow',
        from: replaceSelfWithVar(node.from, def, fixVar),
        to: replaceSelfWithVar(node.to, def, fixVar),
      }
  }
}

const collectPolarity = (
  node: TypeNode,
  param: string,
  polarity: 1 | -1,
  seen: { pos: boolean; neg: boolean },
  def: AdtDefinition,
): void => {
  if (isSelfRecursiveCall(node, def)) return
  switch (node.kind) {
    case 'zero':
    case 'unit':
      return
    case 'var':
      if (node.name === param) {
        if (polarity === 1) seen.pos = true
        else seen.neg = true
      }
      return
    case 'con':
      for (const arg of node.args) {
        collectPolarity(arg, param, polarity, seen, def)
      }
      return
    case 'prod':
    case 'sum':
      for (const item of node.items) {
        collectPolarity(item, param, polarity, seen, def)
      }
      return
    case 'arrow':
      collectPolarity(node.from, param, polarity === 1 ? -1 : 1, seen, def)
      collectPolarity(node.to, param, polarity, seen, def)
  }
}

const buildFmapFieldExpr = (node: TypeNode, param: string, varExpr: string, def: AdtDefinition): string => {
  if (isSelfRecursiveCall(node, def)) return `(fmap f ${varExpr})`
  if (node.kind === 'var' && node.name === param) return `(f ${varExpr})`
  if (node.kind === 'con' && node.args.length > 0 && node.args.some((a) => containsVar(a, param))) {
    if (node.args.length === 1 && node.args[0].kind === 'var' && node.args[0].name === param) {
      return `(fmap f ${varExpr})`
    }
    const inner = buildFmapFieldExpr(node.args[node.args.length - 1], param, 'y', def)
    return `(fmap (\\y -> ${inner}) ${varExpr})`
  }
  if (node.kind === 'prod') {
    const vars = node.items.map((_, idx) => `${varExpr}_${idx}`)
    const mapped = node.items.map((item, idx) => buildFmapFieldExpr(item, param, vars[idx], def))
    return `(let (${vars.join(', ')}) = ${varExpr} in (${mapped.join(', ')}))`
  }
  return varExpr
}

const containsVar = (node: TypeNode, param: string): boolean => {
  switch (node.kind) {
    case 'zero':
    case 'unit':
      return false
    case 'var':
      return node.name === param
    case 'con':
      return node.args.some((a) => containsVar(a, param))
    case 'prod':
    case 'sum':
      return node.items.some((x) => containsVar(x, param))
    case 'arrow':
      return containsVar(node.from, param) || containsVar(node.to, param)
  }
}

const builtinTypeCard = (name: string): bigint | null => {
  if (name === 'Void') return 0n
  if (name === 'Unit') return 1n
  if (name === 'Bool') return 2n
  if (name === 'Ordering') return 3n
  if (name === 'Char') return 1114112n
  return null
}

const evalFieldCard = (node: TypeNode, env: Map<string, bigint>): bigint | null => {
  switch (node.kind) {
    case 'zero':
      return 0n
    case 'unit':
      return 1n
    case 'var':
      return env.get(node.name) ?? null
    case 'con': {
      if (node.args.length === 0) return builtinTypeCard(node.name)
      if (node.name === 'Maybe' && node.args.length === 1) {
        const inner = evalFieldCard(node.args[0], env)
        return inner === null ? null : 1n + inner
      }
      if (node.name === 'Either' && node.args.length === 2) {
        const a = evalFieldCard(node.args[0], env)
        const b = evalFieldCard(node.args[1], env)
        return a === null || b === null ? null : a + b
      }
      if (node.name === 'Pair' && node.args.length === 2) {
        const a = evalFieldCard(node.args[0], env)
        const b = evalFieldCard(node.args[1], env)
        return a === null || b === null ? null : a * b
      }
      return null
    }
    case 'prod': {
      let total = 1n
      for (const item of node.items) {
        const c = evalFieldCard(item, env)
        if (c === null) return null
        total *= c
      }
      return total
    }
    case 'sum': {
      let total = 0n
      for (const item of node.items) {
        const c = evalFieldCard(item, env)
        if (c === null) return null
        total += c
      }
      return total
    }
    case 'arrow': {
      const a = evalFieldCard(node.from, env)
      const b = evalFieldCard(node.to, env)
      if (a === null || b === null) return null
      if (a === 0n) return 1n
      if (b === 0n) return 0n
      if (a > 64n) return null
      return b ** a
    }
  }
}

const builtinValues = (name: string): string[] | null => {
  if (name === 'Void') return []
  if (name === 'Unit') return ['()']
  if (name === 'Bool') return ['False', 'True']
  if (name === 'Ordering') return ['LT', 'EQ', 'GT']
  if (name === 'Int') return ['0', '1']
  if (name === 'String') return ['""', '"a"']
  return null
}

const cartesianProduct = <T>(lists: T[][], limit: number): T[][] => {
  let acc: T[][] = [[]]
  for (const list of lists) {
    if (list.length === 0) return []
    const next: T[][] = []
    for (const prefix of acc) {
      for (const item of list) {
        next.push([...prefix, item])
        if (next.length >= limit) break
      }
      if (next.length >= limit) break
    }
    acc = next
    if (acc.length === 0) break
  }
  return acc
}

const enumNodeValues = (
  node: TypeNode,
  def: AdtDefinition,
  paramValues: Map<string, string[]>,
  selfPool: string[],
  limit: number,
): string[] => {
  if (isSelfRecursiveCall(node, def)) return selfPool.slice(0, limit)
  switch (node.kind) {
    case 'zero':
      return []
    case 'unit':
      return ['()']
    case 'var':
      return (paramValues.get(node.name) ?? [`<${node.name}>`]).slice(0, limit)
    case 'con': {
      if (node.args.length === 0) {
        return (builtinValues(node.name) ?? [`<${node.name}>`]).slice(0, limit)
      }
      if (node.name === 'Maybe' && node.args.length === 1) {
        const inner = enumNodeValues(node.args[0], def, paramValues, selfPool, limit)
        return ['Nothing', ...inner.map((v) => `Just (${v})`)].slice(0, limit)
      }
      if (node.name === 'Either' && node.args.length === 2) {
        const lefts = enumNodeValues(node.args[0], def, paramValues, selfPool, limit)
        const rights = enumNodeValues(node.args[1], def, paramValues, selfPool, limit)
        return [...lefts.map((v) => `Left (${v})`), ...rights.map((v) => `Right (${v})`)].slice(0, limit)
      }
      return [`<${formatTypeNode(node)}>`]
    }
    case 'prod': {
      const partLists = node.items.map((item) => enumNodeValues(item, def, paramValues, selfPool, limit))
      return cartesianProduct(partLists, limit).map((tuple) => `(${tuple.join(', ')})`)
    }
    case 'sum': {
      const out: string[] = []
      node.items.forEach((item, idx) => {
        const vals = enumNodeValues(item, def, paramValues, selfPool, limit)
        for (const v of vals) {
          if (out.length < limit) out.push(`inl_${idx}(${v})`)
        }
      })
      return out
    }
    case 'arrow':
      return [`<fn:${formatTypeNode(node)}>`]
  }
}

const wrapConApp = (name: string, args: string[]): string => {
  if (args.length === 0) return name
  const formattedArgs = args.map((arg) => (/[\s()]/.test(arg) && !arg.startsWith('(') ? `(${arg})` : arg))
  return `${name} ${formattedArgs.join(' ')}`
}

export const analyzeAdt = (
  def: AdtDefinition,
  options?: { paramSizes?: Record<string, number>; maxInhabitants?: number },
): AdtAnalysis => {
  const maxInhabitants = options?.maxInhabitants ?? 20
  const isRecursive = def.constructors.some((c) => c.fields.some((f) => nodeContainsSelf(f, def.name)))
  const fixVar = def.params.includes('x') ? 'r' : 'x'

  const constructors: ConstructorBreakdown[] = def.constructors.map((con) => {
    const recursivePositions: number[] = []
    con.fields.forEach((f, idx) => {
      if (nodeContainsSelf(f, def.name)) recursivePositions.push(idx)
    })
    const productFormula = con.fields.length === 0 ? '1' : con.fields.map(formatTypeNode).join(' × ')
    return {
      name: con.name,
      arity: con.fields.length,
      fields: con.fields.map(formatTypeNode),
      productFormula,
      recursivePositions,
    }
  })

  const polyTerms = def.constructors.map((con) => {
    if (con.fields.length === 0) return '1'
    return con.fields
      .map((f) => {
        const replaced = isRecursive ? replaceSelfWithVar(f, def, fixVar) : f
        return needsParens(replaced, 'prod') ? `(${formatTypeNode(replaced)})` : formatTypeNode(replaced)
      })
      .join(' × ')
  })
  const rawPoly = polyTerms.length === 0 ? '0' : polyTerms.join(' + ')
  const algebraFormula = isRecursive ? `μ${fixVar}. ${rawPoly}` : rawPoly

  let patternFunctor: AdtAnalysis['patternFunctor']
  if (isRecursive) {
    const fName = `${def.name}F`
    const fParams = [...def.params, fixVar]
    const fBranches = def.constructors.map((con) => {
      const conF = `${con.name}F`
      if (con.fields.length === 0) return conF
      const fieldsStr = con.fields
        .map((f) => {
          const replaced = replaceSelfWithVar(f, def, fixVar)
          return needsParens(replaced, 'app') ? `(${formatTypeNode(replaced)})` : formatTypeNode(replaced)
        })
        .join(' ')
      return `${conF} ${fieldsStr}`
    })
    patternFunctor = {
      name: fName,
      params: fParams,
      definitionText: `data ${fName} ${fParams.join(' ')} = ${fBranches.join(' | ')}`,
    }
  }

  const variances: ParamVarianceInfo[] = def.params.map((param) => {
    const seen = { pos: false, neg: false }
    for (const con of def.constructors) {
      for (const field of con.fields) {
        collectPolarity(field, param, 1, seen, def)
      }
    }
    let variance: Variance = 'phantom'
    if (seen.pos && seen.neg) variance = 'invariant'
    else if (seen.pos) variance = 'covariant'
    else if (seen.neg) variance = 'contravariant'

    if (variance === 'covariant' || variance === 'phantom') {
      const fmapClauses = def.constructors.map((con) => {
        if (con.fields.length === 0) return `fmap f ${con.name} = ${con.name}`
        const vars = con.fields.map((_, i) => `x${i}`)
        const mappedArgs = con.fields.map((f, i) => buildFmapFieldExpr(f, param, vars[i], def))
        return `fmap f (${con.name} ${vars.join(' ')}) = ${con.name} ${mappedArgs.join(' ')}`
      })
      return { param, variance, fmapClauses }
    }
    return { param, variance }
  })

  const sizeEnv = new Map<string, bigint>()
  const paramValues = new Map<string, string[]>()
  for (const p of def.params) {
    const sz = Math.max(0, Math.min(8, options?.paramSizes?.[p] ?? 2))
    sizeEnv.set(p, BigInt(sz))
    if (sz === 0) paramValues.set(p, [])
    else if (sz === 1) paramValues.set(p, [`${p}0`])
    else if (sz === 2) paramValues.set(p, [`${p}0`, `${p}1`])
    else
      paramValues.set(
        p,
        Array.from({ length: sz }, (_, i) => `${p}${i}`),
      )
  }

  let pool: string[] = []
  const seenValues = new Set<string>()
  const maxDepth = isRecursive ? 4 : 1
  for (let depth = 0; depth < maxDepth; depth++) {
    const nextLayer: string[] = []
    for (const con of def.constructors) {
      const hasRec = con.fields.some((f) => nodeContainsSelf(f, def.name))
      if (depth === 0 && hasRec) continue
      if (con.fields.length === 0) {
        if (!seenValues.has(con.name)) {
          seenValues.add(con.name)
          nextLayer.push(con.name)
        }
        continue
      }
      const fieldLists = con.fields.map((f) => enumNodeValues(f, def, paramValues, pool, maxInhabitants + 4))
      const combos = cartesianProduct(fieldLists, maxInhabitants + 4)
      for (const combo of combos) {
        const expr = wrapConApp(con.name, combo)
        if (!seenValues.has(expr)) {
          seenValues.add(expr)
          nextLayer.push(expr)
        }
        if (pool.length + nextLayer.length > maxInhabitants) break
      }
      if (pool.length + nextLayer.length > maxInhabitants) break
    }
    pool = [...pool, ...nextLayer]
    if (pool.length > maxInhabitants) break
  }

  let cardinality: CardinalityResult = { kind: 'countable_infinite' }
  if (!isRecursive) {
    let total = 0n
    let known = true
    for (const con of def.constructors) {
      let prod = 1n
      for (const f of con.fields) {
        const c = evalFieldCard(f, sizeEnv)
        if (c === null) {
          known = false
          break
        }
        prod *= c
      }
      if (!known) break
      total += prod
    }
    if (known) cardinality = { kind: 'finite', count: total }
  } else if (pool.length === 0) {
    cardinality = { kind: 'finite', count: 0n }
  }

  const truncated = pool.length > maxInhabitants
  const formatKind = (paramCount: number, star: string): string =>
    paramCount === 0 ? star : `${Array.from({ length: paramCount }, () => star).join(' -> ')} -> ${star}`

  return {
    definition: def,
    kindSignature: formatKind(def.params.length, '*'),
    modernKindSignature: formatKind(def.params.length, 'Type'),
    isRecursive,
    constructors,
    algebraFormula,
    patternFunctor,
    variances,
    cardinality,
    inhabitants: pool.slice(0, maxInhabitants),
    inhabitantsTruncated: truncated,
  }
}

const expandAliases = (node: TypeNode, laws: Set<string>): TypeNode => {
  switch (node.kind) {
    case 'zero':
    case 'unit':
    case 'var':
      return node
    case 'con': {
      const args = node.args.map((a) => expandAliases(a, laws))
      if (node.name === 'Bool' && args.length === 0) {
        laws.add('Bool ≅ 1 + 1')
        return { kind: 'sum', items: [{ kind: 'unit' }, { kind: 'unit' }] }
      }
      if (node.name === 'Maybe' && args.length === 1) {
        laws.add('Maybe a ≅ 1 + a')
        return { kind: 'sum', items: [{ kind: 'unit' }, args[0]] }
      }
      if (node.name === 'Either' && args.length === 2) {
        laws.add('Either a b ≅ a + b')
        return { kind: 'sum', items: [args[0], args[1]] }
      }
      if (node.name === 'Pair' && args.length === 2) {
        laws.add('Pair a b ≅ a × b')
        return { kind: 'prod', items: [args[0], args[1]] }
      }
      return { kind: 'con', name: node.name, args }
    }
    case 'prod':
      return { kind: 'prod', items: node.items.map((x) => expandAliases(x, laws)) }
    case 'sum':
      return { kind: 'sum', items: node.items.map((x) => expandAliases(x, laws)) }
    case 'arrow':
      return { kind: 'arrow', from: expandAliases(node.from, laws), to: expandAliases(node.to, laws) }
  }
}

// Canonical Sum-of-Products-of-Exponentials:
// Each Summand is a sorted multiset of Factor strings (representing a product of non-1 factors).
// Empty Summand list [] represents 0 (Void); a Summand with [] represents 1 (Unit).
type Summand = string[]
type CanonicalSop = Summand[]

const sortFactors = (factors: string[]): string[] => [...factors].sort((a, b) => a.localeCompare(b))

const sortSummands = (sop: CanonicalSop): CanonicalSop =>
  [...sop].sort((a, b) => a.join(' × ').localeCompare(b.join(' × ')))

const sopFromFactor = (factor: string): CanonicalSop => [[factor]]
const sopZero = (): CanonicalSop => []
const sopOne = (): CanonicalSop => [[]]

const addSop = (a: CanonicalSop, b: CanonicalSop, laws: Set<string>): CanonicalSop => {
  if (a.length === 0 || b.length === 0) {
    laws.add('加法单位元：A + 0 ≅ A')
  }
  return sortSummands([...a, ...b])
}

const mulSop = (a: CanonicalSop, b: CanonicalSop, laws: Set<string>): CanonicalSop => {
  if (a.length === 0 || b.length === 0) {
    laws.add('乘法零元：A × 0 ≅ 0')
    return []
  }
  if (a.length > 1 || b.length > 1) {
    laws.add('分配律：A × (B + C) ≅ A × B + A × C')
  }
  const out: CanonicalSop = []
  for (const termA of a) {
    for (const termB of b) {
      if (termA.length === 0 || termB.length === 0) {
        laws.add('乘法单位元：A × 1 ≅ A')
      }
      out.push(sortFactors([...termA, ...termB]))
    }
  }
  return sortSummands(out)
}

const formatSop = (sop: CanonicalSop): string => {
  if (sop.length === 0) return '0'
  return sop.map((factors) => (factors.length === 0 ? '1' : factors.join(' × '))).join(' + ')
}

const formatProductAtom = (factors: string[]): string => {
  if (factors.length === 0) return '1'
  if (factors.length === 1) return factors[0]
  return `(${factors.join(' × ')})`
}

const normalizeToSop = (node: TypeNode, laws: Set<string>): CanonicalSop => {
  switch (node.kind) {
    case 'zero':
      return sopZero()
    case 'unit':
      return sopOne()
    case 'var':
      return sopFromFactor(node.name)
    case 'con': {
      if (node.args.length === 0) return sopFromFactor(node.name)
      const normArgs = node.args.map((arg) => {
        const s = normalizeToSop(arg, laws)
        const str = formatSop(s)
        return /[\s+×→]/.test(str) ? `(${str})` : str
      })
      return sopFromFactor(`${node.name} ${normArgs.join(' ')}`)
    }
    case 'sum': {
      let acc = sopZero()
      for (const item of node.items) {
        acc = addSop(acc, normalizeToSop(item, laws), laws)
      }
      return acc
    }
    case 'prod': {
      let acc = sopOne()
      for (const item of node.items) {
        acc = mulSop(acc, normalizeToSop(item, laws), laws)
      }
      return acc
    }
    case 'arrow':
      return normalizeArrow(node.from, node.to, laws)
  }
}

const normalizeArrow = (fromNode: TypeNode, toNode: TypeNode, laws: Set<string>): CanonicalSop => {
  const fromSop = normalizeToSop(fromNode, laws)
  const toSop = normalizeToSop(toNode, laws)

  // A^0 ≅ 1
  if (fromSop.length === 0) {
    laws.add('零指数律：0 → B ≅ 1')
    return sopOne()
  }

  // 1^A ≅ 1
  if (toSop.length === 1 && toSop[0].length === 0) {
    laws.add('单位余域律：A → 1 ≅ 1')
    return sopOne()
  }

  // 0^A ≅ 0 (when A is not 0)
  if (toSop.length === 0) {
    laws.add('零余域律：A → 0 ≅ 0 (A ≇ 0)')
    return sopZero()
  }

  // C^(A + B) ≅ C^A × C^B
  if (fromSop.length > 1) {
    laws.add('指数和律：(A + B) → C ≅ (A → C) × (B → C)')
    let acc = sopOne()
    for (const branchFactors of fromSop) {
      const branchNode = factorsToTypeNode(branchFactors)
      acc = mulSop(acc, normalizeArrow(branchNode, toNode, laws), laws)
    }
    return acc
  }

  // Now fromSop has exactly 1 product term: fromFactors
  const fromFactors = fromSop[0]

  // A^1 ≅ A
  if (fromFactors.length === 0) {
    laws.add('单位指数律：1 → B ≅ B')
    return toSop
  }

  // (B × C)^A ≅ B^A × C^A
  if (toSop.length === 1 && toSop[0].length > 1) {
    laws.add('指数积律：A → (B × C) ≅ (A → B) × (A → C)')
    let acc = sopOne()
    for (const targetFactor of toSop[0]) {
      const targetNode = parseSingleAtomFactor(targetFactor)
      acc = mulSop(acc, normalizeArrow(factorsToTypeNode(fromFactors), targetNode, laws), laws)
    }
    return acc
  }

  // Currying: (B^A)^X ≅ B^(X × A)
  if (toSop.length === 1 && toSop[0].length === 1) {
    const singleTarget = parseSingleAtomFactor(toSop[0][0])
    if (singleTarget.kind === 'arrow') {
      laws.add('柯里化同构：A → (B → C) ≅ (A × B) → C')
      const mergedFrom: TypeNode = {
        kind: 'prod',
        items: [factorsToTypeNode(fromFactors), singleTarget.from],
      }
      return normalizeArrow(mergedFrom, singleTarget.to, laws)
    }
  }

  const domainStr = formatProductAtom(fromFactors)
  const codomainRaw = formatSop(toSop)
  const codomainStr = /[\s+×→]/.test(codomainRaw) ? `(${codomainRaw})` : codomainRaw
  return sopFromFactor(`${domainStr} → ${codomainStr}`)
}

const factorsToTypeNode = (factors: string[]): TypeNode => {
  if (factors.length === 0) return { kind: 'unit' }
  const nodes = factors.map(parseSingleAtomFactor)
  return nodes.length === 1 ? nodes[0] : { kind: 'prod', items: nodes }
}

const parseSingleAtomFactor = (factor: string): TypeNode => {
  const parsed = parseTypeExpr(factor)
  if (parsed.ok) return parsed.node
  return { kind: 'var', name: factor }
}

const buildWitnessPair = (left: TypeNode, right: TypeNode, isomorphic: boolean): { to: string; from: string } => {
  if (!isomorphic) {
    return {
      to: '-- 两侧规范型不同，不存在双射同构 to :: A -> B',
      from: '-- 两侧规范型不同，不存在逆映射 from :: B -> A',
    }
  }
  const lStr = formatTypeNode(left)
  const rStr = formatTypeNode(right)

  // Currying pattern: (a × b) -> c  <->  a -> (b -> c)
  if (left.kind === 'arrow' && left.from.kind === 'prod' && left.from.items.length === 2 && right.kind === 'arrow') {
    return {
      to: `to :: ${lStr} -> ${rStr}\nto f = \\a b -> f (a, b)`,
      from: `from :: ${rStr} -> ${lStr}\nfrom g = \\(a, b) -> g a b`,
    }
  }
  if (left.kind === 'arrow' && right.kind === 'arrow' && right.from.kind === 'prod' && right.from.items.length === 2) {
    return {
      to: `to :: ${lStr} -> ${rStr}\nto g = \\(a, b) -> g a b`,
      from: `from :: ${rStr} -> ${lStr}\nfrom f = \\a b -> f (a, b)`,
    }
  }

  // Maybe a <-> Either () a or 1 + a
  if (left.kind === 'con' && left.name === 'Maybe') {
    return {
      to: `to :: ${lStr} -> ${rStr}\nto Nothing  = Left ()\nto (Just x) = Right x`,
      from: `from :: ${rStr} -> ${lStr}\nfrom (Left ()) = Nothing\nfrom (Right x) = Just x`,
    }
  }
  if (right.kind === 'con' && right.name === 'Maybe') {
    return {
      to: `to :: ${lStr} -> ${rStr}\nto (Left ()) = Nothing\nto (Right x) = Just x`,
      from: `from :: ${rStr} -> ${lStr}\nfrom Nothing  = Left ()\nfrom (Just x) = Right x`,
    }
  }

  // Bool -> a <-> (a, a)
  if (left.kind === 'arrow' && left.from.kind === 'con' && left.from.name === 'Bool' && right.kind === 'prod') {
    return {
      to: `to :: ${lStr} -> ${rStr}\nto f = (f False, f True)`,
      from: `from :: ${rStr} -> ${lStr}\nfrom (x, y) = \\b -> if b then y else x`,
    }
  }

  // Distributivity: a * (b + c) <-> a * b + a * c
  if (left.kind === 'prod' && left.items.some((x) => x.kind === 'sum')) {
    return {
      to: `to :: ${lStr} -> ${rStr}\nto (a, Left b)  = Left (a, b)\nto (a, Right c) = Right (a, c)`,
      from: `from :: ${rStr} -> ${lStr}\nfrom (Left (a, b))  = (a, Left b)\nfrom (Right (a, c)) = (a, Right c)`,
    }
  }

  return {
    to: `to :: ${lStr} -> ${rStr}\n-- 两端经代数律归约至同一规范型，构成自然双射`,
    from: `from :: ${rStr} -> ${lStr}\n-- 满足 from . to == id 且 to . from == id`,
  }
}

export const checkTypeIsomorphism = (left: TypeNode, right: TypeNode): IsomorphismCheckResult => {
  const laws = new Set<string>()
  const expandedLeft = expandAliases(left, laws)
  const expandedRight = expandAliases(right, laws)
  const normLeft = normalizeToSop(expandedLeft, laws)
  const normRight = normalizeToSop(expandedRight, laws)

  const leftNormalized = formatSop(normLeft)
  const rightNormalized = formatSop(normRight)
  const isomorphic = leftNormalized === rightNormalized
  const witness = buildWitnessPair(left, right, isomorphic)

  return {
    leftNormalized,
    rightNormalized,
    isomorphic,
    appliedLaws: Array.from(laws),
    witnessTo: witness.to,
    witnessFrom: witness.from,
  }
}
