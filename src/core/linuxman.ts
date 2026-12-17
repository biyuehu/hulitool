import { z } from 'zod'

export interface LinuxCommandEntry {
  name: string
  path: string
  description: string
}

const RawCommandSchema = z.object({
  n: z.string(),
  p: z.string(),
  d: z.string(),
})

const RawIndexSchema = z.record(z.string(), RawCommandSchema)

export const POPULAR_LINUX_COMMANDS = [
  'ls',
  'cd',
  'cp',
  'mv',
  'rm',
  'mkdir',
  'find',
  'grep',
  'awk',
  'sed',
  'cat',
  'tail',
  'chmod',
  'chown',
  'tar',
  'ps',
  'kill',
  'df',
  'du',
  'curl',
  'ssh',
  'netstat',
  'ss',
  'systemctl',
]

export const LINUXMAN_INDEX_URLS = [
  'https://unpkg.com/linux-command@latest/dist/data.json',
  'https://cdn.jsdelivr.net/npm/linux-command@latest/dist/data.json',
]

export const getLinuxManDocUrls = (name: string): string[] => {
  const safe = encodeURIComponent(name)
  return [
    `https://unpkg.com/linux-command/command/${safe}.md`,
    `https://cdn.jsdelivr.net/npm/linux-command/command/${safe}.md`,
  ]
}

export const parseLinuxCommandIndex = (raw: string): LinuxCommandEntry[] => {
  const parsed = RawIndexSchema.safeParse(JSON.parse(raw))
  if (!parsed.success) throw new Error('Invalid linux-command index format')
  return Object.values(parsed.data)
    .map((item) => ({ name: item.n, path: item.p, description: item.d }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

export const searchLinuxCommands = (entries: LinuxCommandEntry[], query: string): LinuxCommandEntry[] => {
  const q = query.trim().toLowerCase()
  if (!q) {
    const popularSet = new Set(POPULAR_LINUX_COMMANDS)
    const popular = entries.filter((e) => popularSet.has(e.name))
    return popular.length > 0 ? popular : entries.slice(0, 40)
  }
  const rank = (entry: LinuxCommandEntry): number => {
    const name = entry.name.toLowerCase()
    if (name === q) return 0
    if (name.startsWith(q)) return 1
    if (name.includes(q)) return 2
    if (entry.description.toLowerCase().includes(q)) return 3
    return 4
  }
  return entries
    .map((entry) => ({ entry, score: rank(entry) }))
    .filter((item) => item.score < 4)
    .sort((a, b) => a.score - b.score || a.entry.name.localeCompare(b.entry.name))
    .map((item) => item.entry)
}

const escapeHtml = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')

const renderInline = (raw: string): string =>
  escapeHtml(raw)
    .replace(/`([^`]+)`/g, '<code class="md-inline-code">$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')

export const renderLinuxManMarkdown = (md: string): string => {
  const lines = md.replace(/\r\n/g, '\n').split('\n')
  const out: string[] = []
  let inCode = false
  let codeLines: string[] = []
  let listType: 'ul' | 'ol' | '' = ''

  const closeList = (): void => {
    if (!listType) return
    out.push(`</${listType}>`)
    listType = ''
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (line.trimStart().startsWith('```')) {
      closeList()
      if (!inCode) {
        inCode = true
        codeLines = []
      } else {
        out.push(`<pre class="md-pre"><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`)
        inCode = false
      }
      continue
    }
    if (inCode) {
      codeLines.push(line)
      continue
    }
    const trimmed = line.trim()
    if (!trimmed) {
      closeList()
      continue
    }
    if (i + 1 < lines.length && /^=+$/.test(lines[i + 1].trim())) {
      closeList()
      out.push(`<h1>${renderInline(trimmed)}</h1>`)
      i++
      continue
    }
    if (i + 1 < lines.length && /^-+$/.test(lines[i + 1].trim()) && !/^[-*]\s/.test(trimmed)) {
      closeList()
      out.push(`<h2>${renderInline(trimmed)}</h2>`)
      i++
      continue
    }
    const heading = trimmed.match(/^(#{1,4})\s+(.+)$/)
    if (heading) {
      closeList()
      const level = heading[1].length
      out.push(`<h${level}>${renderInline(heading[2])}</h${level}>`)
      continue
    }
    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      closeList()
      out.push('<hr />')
      continue
    }
    const ul = trimmed.match(/^[-*]\s+(.+)$/)
    if (ul) {
      if (listType !== 'ul') {
        closeList()
        listType = 'ul'
        out.push('<ul>')
      }
      out.push(`<li>${renderInline(ul[1])}</li>`)
      continue
    }
    const ol = trimmed.match(/^\d+\.\s+(.+)$/)
    if (ol) {
      if (listType !== 'ol') {
        closeList()
        listType = 'ol'
        out.push('<ol>')
      }
      out.push(`<li>${renderInline(ol[1])}</li>`)
      continue
    }
    closeList()
    if (trimmed.startsWith('> ')) {
      out.push(`<blockquote>${renderInline(trimmed.slice(2))}</blockquote>`)
      continue
    }
    out.push(`<p>${renderInline(trimmed)}</p>`)
  }
  if (inCode) out.push(`<pre class="md-pre"><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`)
  closeList()
  return out.join('\n')
}
