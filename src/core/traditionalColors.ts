import cnRaw from '@/assets/colors/cn-color.json'
import jpRaw from '@/assets/colors/jp-color.json'
import { rgbToHsl } from '@/core/color'

export type ColorDatasetKey = 'cn' | 'jp'

export type ColorSeriesKey =
  | 'all'
  | 'red'
  | 'purple'
  | 'yellow'
  | 'green'
  | 'cyan'
  | 'blue'
  | 'gray'
  | 'black'
  | 'white'

export interface TraditionalColorItem {
  id: string
  name: string
  traName?: string
  reading: string
  series: Exclude<ColorSeriesKey, 'all'>
  rgb: [number, number, number]
  hex: string
  cmyk: [number, number, number, number]
  description?: string
}

export const COLOR_SERIES_META: { key: ColorSeriesKey; label: string; dot: string }[] = [
  { key: 'all', label: '全部', dot: 'conic-gradient(#e05252, #e0b83a, #48a868, #3d9cb8, #4b6fd4, #9b59b6, #e05252)' },
  { key: 'red', label: '红', dot: '#d94848' },
  { key: 'yellow', label: '黄', dot: '#e0a82e' },
  { key: 'green', label: '绿', dot: '#48a868' },
  { key: 'cyan', label: '青', dot: '#399da8' },
  { key: 'blue', label: '蓝', dot: '#3f68c9' },
  { key: 'purple', label: '紫', dot: '#8d56b8' },
  { key: 'white', label: '白', dot: '#f3f1ec' },
  { key: 'gray', label: '灰', dot: '#8c8c8c' },
  { key: 'black', label: '黑', dot: '#232328' },
]

function classifyRgbSeries(rgb: readonly [number, number, number]): Exclude<ColorSeriesKey, 'all'> {
  const { h, s, l } = rgbToHsl(rgb[0], rgb[1], rgb[2])
  if (l <= 16) return 'black'
  if (l >= 88 && s <= 25) return 'white'
  if (s <= 14) return 'gray'
  if (h < 22 || h >= 335) return 'red'
  if (h < 68) return 'yellow'
  if (h < 158) return 'green'
  if (h < 195) return 'cyan'
  if (h < 258) return 'blue'
  return 'purple'
}

export const CN_TRADITIONAL_COLORS: TraditionalColorItem[] = cnRaw.map((item, idx) => ({
  id: `cn-${idx}`,
  name: item.name,
  traName: item.traName !== item.name ? item.traName : void 0,
  reading: item.pinyin,
  series: item.series as Exclude<ColorSeriesKey, 'all'>,
  rgb: item.rgb as [number, number, number],
  hex: item.hex.toUpperCase(),
  cmyk: item.cmyk as [number, number, number, number],
  description: item.description,
}))

export const JP_TRADITIONAL_COLORS: TraditionalColorItem[] = jpRaw.map((item, idx) => {
  const rgb = item.rgb as [number, number, number]
  return {
    id: `jp-${idx}`,
    name: item.name,
    reading: item.romaji,
    series: classifyRgbSeries(rgb),
    rgb,
    hex: item.hex.toUpperCase(),
    cmyk: item.cmyk as [number, number, number, number],
  }
})

export function isLightRgb(rgb: readonly [number, number, number]): boolean {
  return (rgb[0] * 0.299 + rgb[1] * 0.587 + rgb[2] * 0.114) / 255 > 0.58
}

export function filterTraditionalColors(
  items: TraditionalColorItem[],
  series: ColorSeriesKey,
  query: string,
): TraditionalColorItem[] {
  const q = query.trim().toLowerCase()
  return items.filter((item) => {
    if (series !== 'all' && item.series !== series) return false
    if (!q) return true
    return (
      item.name.toLowerCase().includes(q) ||
      (item.traName ? item.traName.toLowerCase().includes(q) : false) ||
      item.reading.toLowerCase().includes(q) ||
      item.hex.toLowerCase().includes(q) ||
      (item.description ? item.description.toLowerCase().includes(q) : false)
    )
  })
}
