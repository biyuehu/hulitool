import { Base64 } from 'js-base64'
import { z } from 'zod'

export type CfgSymbol =
  | { kind: 'nt'; name: string }
  | { kind: 'lit'; text: string }
  | { kind: 'charset'; raw: string; regex: RegExp; samples: string[] }

export interface CfgRule {
  lhs: string
  rhs: CfgSymbol[]
  internal: boolean
}

export interface CompiledGrammar {
  startSymbol: string
  nonTerminals: string[]
  rules: CfgRule[]
}

export interface ParseTreeNode {
  label: string
  kind: 'nt' | 'terminal'
  text: string
  children: ParseTreeNode[]
}

export interface BnfParseResult {
  ok: boolean
  tree: ParseTreeNode | null
  error: string
  furthestIndex: number
  expected: string[]
}

export interface BnfPreset {
  id: string
  name: string
  startSymbol: string
  sampleInput: string
  grammar: string
}

export const BNF_PRESETS: BnfPreset[] = [
  {
    id: 'expr',
    name: '四则运算（左递归）',
    startSymbol: 'expr',
    sampleInput: '(12 + 34) * 5 - 6',
    grammar: `<expr> ::= <expr> " "* <op> " "* <expr> | "(" " "* <expr> " "* ")" | <num>
<op>   ::= "+" | "-" | "*" | "/"
<num>  ::= [0-9]+`,
  },
  {
    id: 'real',
    name: '实数 (Real Numbers)',
    startSymbol: 'real',
    sampleInput: '-42.08',
    grammar: `<real> ::= <pos> | <neg>
<pos>  ::= ("0" | [1-9] [0-9]*) ("." [0-9]+)?
<neg>  ::= "-" <pos>`,
  },
  {
    id: 'json-mini',
    name: '简化 JSON',
    startSymbol: 'value',
    sampleInput: '{"ok":true,"nums":[1,23]}',
    grammar: `<value>  ::= <object> | <array> | <string> | <number> | "true" | "false" | "null"
<object> ::= "{" (<pair> ("," <pair>)*)? "}"
<pair>   ::= <string> ":" <value>
<array>  ::= "[" (<value> ("," <value>)*)? "]"
<string> ::= "\\"" [a-zA-Z0-9_ ]* "\\""
<number> ::= "-"? ("0" | [1-9] [0-9]*)`,
  },
  {
    id: 'prog',
    name: '迷你编程语言',
    startSymbol: 'program',
    sampleInput: 'if(x<10){print(x+1)}else{x:=0}',
    grammar: `<program>   ::= <statement>
<statement> ::= <assign> | <if_stmt> | "print(" <m_exp> ")" | <statement> ";" <statement>
<assign>    ::= <var> ":=" <m_exp>
<if_stmt>   ::= "if(" <b_exp> "){" <statement> "}" ("else{" <statement> "}")?
<m_exp>     ::= <num> | <var> | "(" <m_exp> ")" | <m_exp> <mop> <m_exp>
<b_exp>     ::= "true" | "false" | <m_exp> <cmp> <m_exp>
<mop>       ::= "+" | "-" | "*" | "/"
<cmp>       ::= "==" | "!=" | "<" | ">"
<num>       ::= [0-9]+
<var>       ::= [a-z]+`,
  },
]

type ExprAst =
  | { kind: 'alt'; branches: ExprAst[] }
  | { kind: 'seq'; items: ExprAst[] }
  | { kind: 'rep'; inner: ExprAst; min: number; max: number | null }
  | { kind: 'nt'; name: string }
  | { kind: 'lit'; text: string }
  | { kind: 'charset'; raw: string; regex: RegExp; samples: string[] }
  | { kind: 'empty' }

const buildCharsetSamples = (regex: RegExp): string[] => {
  const out: string[] = []
  for (let code = 32; code <= 126; code++) {
    const ch = String.fromCharCode(code)
    if (regex.test(ch)) out.push(ch)
  }
  return out
}

const unescapeLiteral = (raw: string): string =>
  raw.replace(/\\(.)/g, (_, ch: string) => {
    if (ch === 'n') return '\n'
    if (ch === 't') return '\t'
    if (ch === 'r') return '\r'
    return ch
  })

class ExprParser {
  private readonly src: string
  private pos = 0

  public constructor(src: string) {
    this.src = src
  }

  public parse(): ExprAst {
    const node = this.parseAlt()
    this.skipWs()
    if (this.pos < this.src.length) {
      throw new Error(`文法表达式存在无法识别的字符 "${this.src[this.pos]}" (位置 ${this.pos + 1})`)
    }
    return node
  }

  private skipWs(): void {
    while (this.pos < this.src.length && /\s/.test(this.src[this.pos])) this.pos += 1
  }

  private parseAlt(): ExprAst {
    const branches: ExprAst[] = [this.parseSeq()]
    while (true) {
      this.skipWs()
      if (this.src[this.pos] !== '|') break
      this.pos += 1
      branches.push(this.parseSeq())
    }
    return branches.length === 1 ? branches[0] : { kind: 'alt', branches }
  }

  private parseSeq(): ExprAst {
    const items: ExprAst[] = []
    while (true) {
      this.skipWs()
      const ch = this.src[this.pos]
      if (ch === void 0 || ch === '|' || ch === ')') break
      items.push(this.parsePostfix())
    }
    if (items.length === 0) return { kind: 'empty' }
    return items.length === 1 ? items[0] : { kind: 'seq', items }
  }

  private parsePostfix(): ExprAst {
    let node = this.parseAtom()
    while (true) {
      this.skipWs()
      const ch = this.src[this.pos]
      if (ch === '*') {
        this.pos += 1
        node = { kind: 'rep', inner: node, min: 0, max: null }
      } else if (ch === '+') {
        this.pos += 1
        node = { kind: 'rep', inner: node, min: 1, max: null }
      } else if (ch === '?') {
        this.pos += 1
        node = { kind: 'rep', inner: node, min: 0, max: 1 }
      } else {
        break
      }
    }
    return node
  }

  private parseAtom(): ExprAst {
    this.skipWs()
    const ch = this.src[this.pos]
    if (ch === '(') {
      this.pos += 1
      const inner = this.parseAlt()
      this.skipWs()
      if (this.src[this.pos] !== ')') throw new Error('括号 "(" 未闭合')
      this.pos += 1
      return inner
    }
    if (ch === '<') {
      const end = this.src.indexOf('>', this.pos + 1)
      if (end === -1) throw new Error('非终结符 "<" 未闭合')
      const name = this.src.slice(this.pos + 1, end).trim()
      if (!name) throw new Error('非终结符名称不能为空')
      this.pos = end + 1
      return { kind: 'nt', name }
    }
    if (ch === '"' || ch === "'") {
      const quote = ch
      this.pos += 1
      let raw = ''
      while (this.pos < this.src.length && this.src[this.pos] !== quote) {
        if (this.src[this.pos] === '\\' && this.pos + 1 < this.src.length) {
          raw += this.src[this.pos] + this.src[this.pos + 1]
          this.pos += 2
        } else {
          raw += this.src[this.pos]
          this.pos += 1
        }
      }
      if (this.src[this.pos] !== quote) throw new Error(`字符串字面量 ${quote} 未闭合`)
      this.pos += 1
      const text = unescapeLiteral(raw)
      return text.length === 0 ? { kind: 'empty' } : { kind: 'lit', text }
    }
    if (ch === '[') {
      let i = this.pos + 1
      while (i < this.src.length && this.src[i] !== ']') {
        if (this.src[i] === '\\' && i + 1 < this.src.length) i += 2
        else i += 1
      }
      if (i >= this.src.length) throw new Error('字符类 "[" 未闭合')
      const raw = this.src.slice(this.pos, i + 1)
      this.pos = i + 1
      try {
        const regex = new RegExp(`^${raw}$`)
        const samples = buildCharsetSamples(regex)
        if (samples.length === 0) throw new Error(`字符类 ${raw} 未匹配任何可打印字符`)
        return { kind: 'charset', raw, regex, samples }
      } catch (err) {
        throw new Error(err instanceof Error ? err.message : `无效字符类 ${raw}`)
      }
    }
    if (ch === 'ε') {
      this.pos += 1
      return { kind: 'empty' }
    }
    const ident = this.src.slice(this.pos).match(/^[A-Za-z_][A-Za-z0-9_-]*/)
    if (ident) {
      this.pos += ident[0].length
      if (ident[0] === 'epsilon') return { kind: 'empty' }
      return { kind: 'nt', name: ident[0] }
    }
    throw new Error(`意外字符 "${ch}"`)
  }
}

const stripLineComment = (line: string): string => {
  let quote = ''
  let inBracket = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (quote) {
      if (ch === '\\') i += 1
      else if (ch === quote) quote = ''
      continue
    }
    if (inBracket) {
      if (ch === '\\') i += 1
      else if (ch === ']') inBracket = false
      continue
    }
    if (ch === '"' || ch === "'") quote = ch
    else if (ch === '[') inBracket = true
    else if (ch === '#' || (ch === '/' && line[i + 1] === '/')) return line.slice(0, i)
  }
  return line
}

export const compileBnfGrammar = (source: string): CompiledGrammar => {
  const lines = source.replace(/\r\n/g, '\n').split('\n')
  const rawDefs: { lhs: string; rhs: string }[] = []
  for (let i = 0; i < lines.length; i++) {
    const cleaned = stripLineComment(lines[i]).trim()
    if (!cleaned) continue
    const ruleMatch = cleaned.match(/^(?:<([^<>]+)>|([A-Za-z_][A-Za-z0-9_-]*))\s*(?:::=|=)\s*(.*)$/)
    if (ruleMatch) {
      const lhs = (ruleMatch[1] ?? ruleMatch[2]).trim()
      rawDefs.push({ lhs, rhs: ruleMatch[3] })
    } else if (rawDefs.length > 0) {
      rawDefs[rawDefs.length - 1].rhs += ` ${cleaned}`
    } else {
      throw new Error(`第 ${i + 1} 行语法错误：缺少产生式定义 "::="`)
    }
  }
  if (rawDefs.length === 0) throw new Error('请至少定义一条 BNF / EBNF 规则')

  const nonTerminals: string[] = []
  const definedSet = new Set<string>()
  const referenced = new Set<string>()
  const rules: CfgRule[] = []
  let auxCounter = 0
  const nextAux = (tag: string): string => `__${tag}_${auxCounter++}`

  const lowerExpr = (ast: ExprAst): CfgSymbol[][] => {
    if (ast.kind === 'empty') return [[]]
    if (ast.kind === 'nt') {
      referenced.add(ast.name)
      return [[{ kind: 'nt', name: ast.name }]]
    }
    if (ast.kind === 'lit') return [[{ kind: 'lit', text: ast.text }]]
    if (ast.kind === 'charset') return [[{ kind: 'charset', raw: ast.raw, regex: ast.regex, samples: ast.samples }]]
    if (ast.kind === 'alt') return ast.branches.flatMap(lowerExpr)
    if (ast.kind === 'seq') {
      let combos: CfgSymbol[][] = [[]]
      for (const item of ast.items) {
        const sub = lowerExpr(item)
        const next: CfgSymbol[][] = []
        for (const prefix of combos) {
          for (const tail of sub) next.push([...prefix, ...tail])
        }
        combos = next
      }
      return combos
    }
    const innerAlts = lowerExpr(ast.inner)
    const innerSym: CfgSymbol =
      innerAlts.length === 1 && innerAlts[0].length === 1
        ? innerAlts[0][0]
        : (() => {
            const g = nextAux('grp')
            for (const rhs of innerAlts) rules.push({ lhs: g, rhs, internal: true })
            return { kind: 'nt', name: g }
          })()
    if (ast.min === 0 && ast.max === 1) {
      const opt = nextAux('opt')
      rules.push({ lhs: opt, rhs: [], internal: true })
      rules.push({ lhs: opt, rhs: [innerSym], internal: true })
      return [[{ kind: 'nt', name: opt }]]
    }
    if (ast.min === 0 && ast.max === null) {
      const star = nextAux('star')
      rules.push({ lhs: star, rhs: [], internal: true })
      rules.push({ lhs: star, rhs: [innerSym, { kind: 'nt', name: star }], internal: true })
      return [[{ kind: 'nt', name: star }]]
    }
    const plus = nextAux('plus')
    rules.push({ lhs: plus, rhs: [innerSym], internal: true })
    rules.push({ lhs: plus, rhs: [innerSym, { kind: 'nt', name: plus }], internal: true })
    return [[{ kind: 'nt', name: plus }]]
  }

  for (const def of rawDefs) {
    if (!definedSet.has(def.lhs)) {
      definedSet.add(def.lhs)
      nonTerminals.push(def.lhs)
    }
    const ast = new ExprParser(def.rhs).parse()
    for (const rhs of lowerExpr(ast)) rules.push({ lhs: def.lhs, rhs, internal: false })
  }

  const missing: string[] = []
  for (const name of referenced) {
    if (!definedSet.has(name)) missing.push(`<${name}>`)
  }
  if (missing.length > 0) throw new Error(`存在未定义的非终结符：${missing.join(', ')}`)

  return { startSymbol: nonTerminals[0], nonTerminals, rules }
}

interface EarleyState {
  ruleIdx: number
  dot: number
  start: number
  children: ParseTreeNode[]
}

const flattenChildren = (nodes: ParseTreeNode[]): ParseTreeNode[] => {
  const out: ParseTreeNode[] = []
  for (const n of nodes) {
    if (n.label.startsWith('__')) out.push(...n.children)
    else out.push(n)
  }
  return out
}

export const parseWithEarley = (grammar: CompiledGrammar, input: string, startSymbol: string): BnfParseResult => {
  const start = startSymbol || grammar.startSymbol
  const rulesByLhs = new Map<string, number[]>()
  for (let i = 0; i < grammar.rules.length; i++) {
    const lhs = grammar.rules[i].lhs
    const arr = rulesByLhs.get(lhs)
    if (arr) arr.push(i)
    else rulesByLhs.set(lhs, [i])
  }

  const n = input.length
  const chart: EarleyState[][] = Array.from({ length: n + 1 }, () => [])
  const seen: Set<string>[] = Array.from({ length: n + 1 }, () => new Set<string>())
  let furthestIndex = 0
  let expectedAtFurthest = new Set<string>()

  const addState = (pos: number, st: EarleyState): boolean => {
    const key = `${st.ruleIdx}:${st.dot}:${st.start}`
    if (seen[pos].has(key)) return false
    seen[pos].add(key)
    chart[pos].push(st)
    return true
  }

  for (const idx of rulesByLhs.get(start) ?? []) {
    addState(0, { ruleIdx: idx, dot: 0, start: 0, children: [] })
  }

  for (let i = 0; i <= n; i++) {
    let cursor = 0
    while (cursor < chart[i].length) {
      const st = chart[i][cursor++]
      const rule = grammar.rules[st.ruleIdx]
      if (st.dot < rule.rhs.length) {
        const sym = rule.rhs[st.dot]
        if (sym.kind === 'nt') {
          for (const nextRuleIdx of rulesByLhs.get(sym.name) ?? []) {
            addState(i, { ruleIdx: nextRuleIdx, dot: 0, start: i, children: [] })
          }
          // Handle already-completed nullable derivations at position i
          for (const prev of chart[i]) {
            const prevRule = grammar.rules[prev.ruleIdx]
            if (prev.start === i && prev.dot === prevRule.rhs.length && prevRule.lhs === sym.name) {
              const node: ParseTreeNode = {
                label: sym.name,
                kind: 'nt',
                text: '',
                children: flattenChildren(prev.children),
              }
              addState(i, {
                ruleIdx: st.ruleIdx,
                dot: st.dot + 1,
                start: st.start,
                children: [...st.children, node],
              })
            }
          }
        } else if (sym.kind === 'lit') {
          if (i >= furthestIndex) {
            if (i > furthestIndex) {
              furthestIndex = i
              expectedAtFurthest = new Set<string>()
            }
            expectedAtFurthest.add(JSON.stringify(sym.text))
          }
          if (i + sym.text.length <= n && input.startsWith(sym.text, i)) {
            const node: ParseTreeNode = {
              label: JSON.stringify(sym.text),
              kind: 'terminal',
              text: sym.text,
              children: [],
            }
            addState(i + sym.text.length, {
              ruleIdx: st.ruleIdx,
              dot: st.dot + 1,
              start: st.start,
              children: [...st.children, node],
            })
          }
        } else {
          if (i >= furthestIndex) {
            if (i > furthestIndex) {
              furthestIndex = i
              expectedAtFurthest = new Set<string>()
            }
            expectedAtFurthest.add(sym.raw)
          }
          if (i < n && sym.regex.test(input[i])) {
            const node: ParseTreeNode = { label: sym.raw, kind: 'terminal', text: input[i], children: [] }
            addState(i + 1, {
              ruleIdx: st.ruleIdx,
              dot: st.dot + 1,
              start: st.start,
              children: [...st.children, node],
            })
          }
        }
      } else {
        const completedNode: ParseTreeNode = {
          label: rule.lhs,
          kind: 'nt',
          text: input.slice(st.start, i),
          children: flattenChildren(st.children),
        }
        for (const waiter of chart[st.start]) {
          const waiterRule = grammar.rules[waiter.ruleIdx]
          const nextSym = waiterRule.rhs[waiter.dot]
          if (nextSym && nextSym.kind === 'nt' && nextSym.name === rule.lhs) {
            addState(i, {
              ruleIdx: waiter.ruleIdx,
              dot: waiter.dot + 1,
              start: waiter.start,
              children: [...waiter.children, completedNode],
            })
          }
        }
      }
    }
  }

  for (const st of chart[n]) {
    const rule = grammar.rules[st.ruleIdx]
    if (st.start === 0 && st.dot === rule.rhs.length && rule.lhs === start) {
      return {
        ok: true,
        tree: { label: start, kind: 'nt', text: input, children: flattenChildren(st.children) },
        error: '',
        furthestIndex: n,
        expected: [],
      }
    }
  }

  const expected = Array.from(expectedAtFurthest).slice(0, 8)
  const actual = furthestIndex < n ? JSON.stringify(input[furthestIndex]) : '输入结束'
  return {
    ok: false,
    tree: null,
    error: `位置 ${furthestIndex + 1} 匹配失败：遇到 ${actual}${expected.length > 0 ? `，期望 ${expected.join(' 或 ')}` : ''}`,
    furthestIndex,
    expected,
  }
}

export const generateRandomSentence = (grammar: CompiledGrammar, startSymbol: string, maxDepth = 10): string => {
  const rulesByLhs = new Map<string, CfgRule[]>()
  for (const rule of grammar.rules) {
    const arr = rulesByLhs.get(rule.lhs)
    if (arr) arr.push(rule)
    else rulesByLhs.set(rule.lhs, [rule])
  }

  const minCost = new Map<string, number>()
  let changed = true
  while (changed) {
    changed = false
    for (const rule of grammar.rules) {
      let cost = 1
      let possible = true
      for (const sym of rule.rhs) {
        if (sym.kind === 'nt') {
          const c = minCost.get(sym.name)
          if (c === void 0) {
            possible = false
            break
          }
          cost += c
        }
      }
      if (possible) {
        const prev = minCost.get(rule.lhs)
        if (prev === void 0 || cost < prev) {
          minCost.set(rule.lhs, cost)
          changed = true
        }
      }
    }
  }

  const expand = (symbol: string, depth: number): string => {
    const candidates = rulesByLhs.get(symbol) ?? []
    if (candidates.length === 0) return ''
    const ruleCost = (r: CfgRule): number => {
      let c = 1
      for (const s of r.rhs) {
        if (s.kind === 'nt') c += minCost.get(s.name) ?? 999
      }
      return c
    }
    const chosen =
      depth >= maxDepth
        ? candidates.reduce((best, cur) => (ruleCost(cur) < ruleCost(best) ? cur : best), candidates[0])
        : candidates[Math.floor(Math.random() * candidates.length)]

    let out = ''
    for (const sym of chosen.rhs) {
      if (sym.kind === 'lit') out += sym.text
      else if (sym.kind === 'charset') out += sym.samples[Math.floor(Math.random() * sym.samples.length)]
      else out += expand(sym.name, depth + (chosen.internal ? 0 : 1))
    }
    return out
  }

  return expand(startSymbol || grammar.startSymbol, 0)
}

const BnfShareSchema = z.object({
  g: z.string(),
  s: z.string(),
  i: z.string(),
})

export interface BnfShareState {
  grammar: string
  startSymbol: string
  input: string
}

export const encodeBnfShare = (state: BnfShareState): string =>
  Base64.encodeURI(JSON.stringify({ g: state.grammar, s: state.startSymbol, i: state.input }))

export const decodeBnfShare = (encoded: string): BnfShareState | null => {
  try {
    const parsed = BnfShareSchema.safeParse(JSON.parse(Base64.decode(encoded)))
    if (!parsed.success) return null
    return { grammar: parsed.data.g, startSymbol: parsed.data.s, input: parsed.data.i }
  } catch {
    return null
  }
}
