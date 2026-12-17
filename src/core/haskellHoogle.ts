import { z } from 'zod'

export interface HoogleEntry {
  signature: string
  moduleName: string
  moduleUrl: string
  packageName: string
  packageUrl: string
  kind: string
  url: string
  docsHtml: string
}

export interface HoogleQuickQuery {
  label: string
  query: string
  hint: string
}

export const HOOGLE_QUICK_QUERIES: HoogleQuickQuery[] = [
  { label: 'fmap', query: 'fmap', hint: 'Functor 映射' },
  { label: '(a -> b) -> f a -> f b', query: '(a -> b) -> f a -> f b', hint: '按类型签名反查' },
  { label: 'm a -> (a -> m b) -> m b', query: 'm a -> (a -> m b) -> m b', hint: 'Monad bind (>>=)' },
  { label: 'foldr', query: '+base foldr', hint: 'Foldable 右折叠' },
  { label: 'traverse', query: '+base traverse', hint: 'Traversable 遍历' },
  { label: 'Either', query: '+base Either', hint: '错误处理和类型' },
  { label: 'Maybe', query: '+base Maybe', hint: '可选值类型' },
  { label: 'Data.Map', query: '+containers Data.Map', hint: '有序映射表' },
]

const HoogleNamedLinkSchema = z.object({
  name: z.string().optional(),
  url: z.string().optional(),
})

const HoogleRawItemSchema = z.object({
  item: z.string(),
  docs: z.string(),
  type: z.string(),
  url: z.string(),
  module: HoogleNamedLinkSchema.optional(),
  package: HoogleNamedLinkSchema.optional(),
})

const HoogleRawListSchema = z.array(HoogleRawItemSchema)

export const decodeHtmlEntities = (s: string): string =>
  s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')

export const stripHoogleItemHtml = (itemHtml: string): string =>
  decodeHtmlEntities(itemHtml.replace(/<[^>]+>/g, '')).trim()

export const sanitizeHoogleDocsHtml = (html: string): string =>
  html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/<a(?:\s+[^>]*)?>([\s\S]*?)<\/a>/gi, '<span class="hg-ref">$1</span>')

export const buildHoogleApiUrl = (query: string, start: number, count: number): string =>
  `https://hoogle.haskell.org/?mode=json&hoogle=${encodeURIComponent(query.trim())}&start=${start}&count=${count}`

export const parseHoogleResponse = (payload: unknown): HoogleEntry[] => {
  const parsed = HoogleRawListSchema.safeParse(payload)
  if (!parsed.success) throw new Error('Hoogle 接口返回格式异常')
  return parsed.data.map((raw) => {
    const mod = raw.module ?? { name: '', url: '' }
    const pkg = raw.package ?? { name: '', url: '' }
    return {
      signature: stripHoogleItemHtml(raw.item),
      moduleName: mod.name ?? '',
      moduleUrl: mod.url ?? '',
      packageName: pkg.name ?? '',
      packageUrl: pkg.url ?? '',
      kind: raw.type || 'value',
      url: raw.url,
      docsHtml: sanitizeHoogleDocsHtml(raw.docs),
    }
  })
}

export const fetchHoogleEntries = async (query: string, start: number, count: number): Promise<HoogleEntry[]> => {
  const q = query.trim()
  if (!q) return []
  const res = await fetch(buildHoogleApiUrl(q, start, count))
  if (!res.ok) throw new Error(`Hoogle 请求失败 (${res.status})`)
  return parseHoogleResponse(await res.json())
}
