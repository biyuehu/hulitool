import beautyRaw from '@/assets/data/beautyimg.txt?raw'

export type BeautySourceKey = 'all' | 'alicdn' | 'chaoxing'

export interface BeautyImageItem {
  id: number
  url: string
  source: Exclude<BeautySourceKey, 'all'>
}

export function resolveBeautyUrl(rawLine: string): BeautyImageItem | null {
  const cleaned = rawLine.replace(/\s+/g, '')
  if (!cleaned) return null
  if (cleaned.includes('http')) {
    return {
      id: 0,
      url: cleaned.replace(/^http:\/\//i, 'https://'),
      source: 'alicdn',
    }
  }
  return {
    id: 0,
    url: `https://p.ananas.chaoxing.com/star3/origin/${cleaned}.png`,
    source: 'chaoxing',
  }
}

export const BEAUTY_IMAGE_LIST: BeautyImageItem[] = beautyRaw
  .split(/\r?\n/)
  .map((line) => resolveBeautyUrl(line))
  .filter((item): item is BeautyImageItem => item !== null)
  .map((item, idx) => ({ ...item, id: idx + 1 }))

export function filterBeautyImages(items: BeautyImageItem[], source: BeautySourceKey): BeautyImageItem[] {
  return source === 'all' ? items : items.filter((item) => item.source === source)
}

export function pickShuffledBatch(items: BeautyImageItem[], count: number): BeautyImageItem[] {
  const copy = items.slice()
  const limit = Math.min(count, copy.length)
  for (let i = 0; i < limit; i++) {
    const j = i + Math.floor(Math.random() * (copy.length - i))
    const tmp = copy[i]
    copy[i] = copy[j]
    copy[j] = tmp
  }
  return copy.slice(0, limit)
}
