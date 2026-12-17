import { z } from 'zod'

export interface DecisionItem {
  id: string
  name: string
  weight: number
  enabled: boolean
}

export interface DecisionCollection {
  id: string
  name: string
  items: DecisionItem[]
}

export interface DecisionHistoryEntry {
  id: string
  question: string
  itemName: string
  timestamp: number
}

export interface DecisionState {
  activeId: string
  collections: DecisionCollection[]
  history: DecisionHistoryEntry[]
}

const DecisionItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  weight: z.number().finite().min(0),
  enabled: z.boolean(),
})

const DecisionCollectionSchema = z.object({
  id: z.string(),
  name: z.string(),
  items: z.array(DecisionItemSchema),
})

const DecisionStateSchema = z.object({
  activeId: z.string(),
  collections: z.array(DecisionCollectionSchema).min(1),
  history: z.array(
    z.object({
      id: z.string(),
      question: z.string(),
      itemName: z.string(),
      timestamp: z.number(),
    }),
  ),
})

const makeItems = (prefix: string, names: string[]): DecisionItem[] =>
  names.map((name, idx) => ({ id: `${prefix}-${idx}`, name, weight: 1, enabled: true }))

export const createDefaultCollections = (): DecisionCollection[] => [
  {
    id: 'meal',
    name: '今天吃什么？',
    items: makeItems('meal', [
      '黄焖鸡米饭',
      '兰州拉面',
      '沙县小吃',
      '麻辣烫',
      '盖浇饭',
      '火锅',
      '烤肉',
      '水饺',
      '日料定食',
      '轻食沙拉',
      '螺蛳粉',
      '煲仔饭',
    ]),
  },
  {
    id: 'drink',
    name: '喝点什么？',
    items: makeItems('dr', [
      '美式咖啡',
      '生椰拿铁',
      '杨枝甘露',
      '柠檬茶',
      '珍珠奶茶',
      '抹茶拿铁',
      '果茶',
      '乌龙鲜奶茶',
    ]),
  },
  {
    id: 'weekend',
    name: '周末去哪儿？',
    items: makeItems('wk', [
      '逛公园散步',
      '看场电影',
      '宅家休息',
      '打卡新餐厅',
      '去书店 / 图书馆',
      '逛博物馆 / 看展',
      '近郊短途游',
      '约朋友桌游',
    ]),
  },
  {
    id: 'game',
    name: '今晚玩什么？',
    items: makeItems('gm', ['单机大作推剧情', '肉鸽刷一把', '和朋友开黑', '听歌发呆', '补番 / 看剧', '学点新东西']),
  },
  {
    id: 'priority',
    name: '先做哪件事？',
    items: makeItems('pr', ['先处理最紧急的', '先做最简单的热身', '列个 3 步清单再开始', '休息 10 分钟再动手']),
  },
]

export const createDefaultDecisionState = (): DecisionState => {
  const collections = createDefaultCollections()
  return { activeId: collections[0].id, collections, history: [] }
}

export const restoreDecisionState = (raw: string | null): DecisionState => {
  if (!raw) return createDefaultDecisionState()
  try {
    const parsed = DecisionStateSchema.safeParse(JSON.parse(raw))
    if (!parsed.success) return createDefaultDecisionState()
    const hasActive = parsed.data.collections.some((c) => c.id === parsed.data.activeId)
    return {
      activeId: hasActive ? parsed.data.activeId : parsed.data.collections[0].id,
      collections: parsed.data.collections,
      history: parsed.data.history.slice(0, 20),
    }
  } catch {
    return createDefaultDecisionState()
  }
}

export const getTotalWeight = (items: DecisionItem[]): number => {
  let sum = 0
  for (const item of items) {
    if (item.enabled && item.weight > 0) sum += item.weight
  }
  return sum
}

export const pickWeightedItem = (items: DecisionItem[], unitRandom: number): DecisionItem | null => {
  const active = items.filter((item) => item.enabled && item.weight > 0)
  if (active.length === 0) return null
  const total = getTotalWeight(active)
  if (total <= 0) return null
  const clamped = Math.min(0.999999999, Math.max(0, unitRandom))
  let threshold = clamped * total
  for (const item of active) {
    threshold -= item.weight
    if (threshold < 0) return item
  }
  return active[active.length - 1]
}

export const parseBulkItems = (raw: string): DecisionItem[] => {
  const tokens = raw
    .split(/[\n,，]+/)
    .map((s) => s.trim())
    .filter(Boolean)
  return tokens.map((token, idx) => {
    const match = token.match(/^(.+?)\s*[:：*]\s*(\d+(?:\.\d+)?)$/)
    const name = match ? match[1].trim() : token
    const parsedWeight = match ? Number(match[2]) : 1
    const weight = Number.isFinite(parsedWeight) && parsedWeight > 0 ? Math.round(parsedWeight * 10) / 10 : 1
    return {
      id: `bulk-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      weight,
      enabled: true,
    }
  })
}
