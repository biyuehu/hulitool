import rawCategories from '@/assets/data/symbols.json'

export interface SymbolItem {
  char: string
  name: string
  code: string
  tags: string
}

export interface SymbolCategory {
  id: string
  label: string
  items: SymbolItem[]
}

const toCode = (ch: string): string => {
  const cp = ch.codePointAt(0)
  return cp !== void 0 ? `U+${cp.toString(16).toUpperCase().padStart(4, '0')}` : ''
}

export const SYMBOL_CATEGORIES: SymbolCategory[] = rawCategories.map((cat) => ({
  id: cat.id,
  label: cat.label,
  items: cat.items.map(([char, name, tags]) => ({ char, name, code: toCode(char), tags: tags ?? '' })),
}))

export const filterSymbols = (query: string, categoryId = 'ALL'): SymbolItem[] => {
  const q = query.trim().toLowerCase()
  const items = (
    categoryId === 'ALL' ? SYMBOL_CATEGORIES : SYMBOL_CATEGORIES.filter((c) => c.id === categoryId)
  ).flatMap((c) => c.items)
  if (!q) return items
  return items.filter(
    (item) =>
      item.char.toLowerCase().includes(q) ||
      item.name.toLowerCase().includes(q) ||
      item.code.toLowerCase().includes(q) ||
      item.tags.toLowerCase().includes(q),
  )
}
