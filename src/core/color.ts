export interface RgbColor {
  r: number
  g: number
  b: number
}

export interface HslColor {
  h: number
  s: number
  l: number
}

export interface ColorPalettes {
  complement: string
  analogous: string[]
  triad: string[]
}

export interface ExtractedColor {
  hex: string
  rgb: RgbColor
  ratio: number
}

const clampByte = (n: number): number => Math.min(255, Math.max(0, Math.round(n)))

export const rgbToHex = (r: number, g: number, b: number): string =>
  `#${((1 << 24) + (clampByte(r) << 16) + (clampByte(g) << 8) + clampByte(b)).toString(16).slice(1)}`

export const hexToRgb = (hex: string): RgbColor | null => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex.trim())
  return result ? { r: parseInt(result[1], 16), g: parseInt(result[2], 16), b: parseInt(result[3], 16) } : null
}

export const rgbToHsl = (r: number, g: number, b: number): HslColor => {
  const rn = clampByte(r) / 255
  const gn = clampByte(g) / 255
  const bn = clampByte(b) / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const l = (max + min) / 2
  if (max === min) return { h: 0, s: 0, l: Math.round(l * 100) }
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  let h = 0
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0)
  else if (max === gn) h = (bn - rn) / d + 2
  else h = (rn - gn) / d + 4
  return { h: Math.round(h * 60), s: Math.round(s * 100), l: Math.round(l * 100) }
}

const hueToChannel = (p: number, q: number, t: number): number => {
  const tn = t < 0 ? t + 1 : t > 1 ? t - 1 : t
  if (tn < 1 / 6) return p + (q - p) * 6 * tn
  if (tn < 1 / 2) return q
  if (tn < 2 / 3) return p + (q - p) * (2 / 3 - tn) * 6
  return p
}

export const hslToRgb = (h: number, s: number, l: number): RgbColor => {
  const hn = (((h % 360) + 360) % 360) / 360
  const sn = Math.min(100, Math.max(0, s)) / 100
  const ln = Math.min(100, Math.max(0, l)) / 100
  if (sn === 0) {
    const v = Math.round(ln * 255)
    return { r: v, g: v, b: v }
  }
  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn
  const p = 2 * ln - q
  return {
    r: Math.round(hueToChannel(p, q, hn + 1 / 3) * 255),
    g: Math.round(hueToChannel(p, q, hn) * 255),
    b: Math.round(hueToChannel(p, q, hn - 1 / 3) * 255),
  }
}

const linearize = (channel: number): number => {
  const c = clampByte(channel) / 255
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

export const relativeLuminance = (color: RgbColor): number =>
  0.2126 * linearize(color.r) + 0.7152 * linearize(color.g) + 0.0722 * linearize(color.b)

export const contrastRatio = (a: RgbColor, b: RgbColor): number => {
  const la = relativeLuminance(a)
  const lb = relativeLuminance(b)
  const lighter = Math.max(la, lb)
  const darker = Math.min(la, lb)
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100
}

const shiftHueHex = (hsl: HslColor, offset: number): string => {
  const rgb = hslToRgb(hsl.h + offset, hsl.s, hsl.l)
  return rgbToHex(rgb.r, rgb.g, rgb.b)
}

export const generatePalettes = (r: number, g: number, b: number): ColorPalettes => {
  const hsl = rgbToHsl(r, g, b)
  return {
    complement: shiftHueHex(hsl, 180),
    analogous: [shiftHueHex(hsl, -30), rgbToHex(r, g, b), shiftHueHex(hsl, 30)],
    triad: [rgbToHex(r, g, b), shiftHueHex(hsl, 120), shiftHueHex(hsl, 240)],
  }
}

interface ColorSample {
  r: number
  g: number
  b: number
  count: number
}

const channelRange = (pixels: ColorSample[]): { channel: 'r' | 'g' | 'b'; span: number } => {
  let minR = 255
  let maxR = 0
  let minG = 255
  let maxG = 0
  let minB = 255
  let maxB = 0
  for (const p of pixels) {
    if (p.r < minR) minR = p.r
    if (p.r > maxR) maxR = p.r
    if (p.g < minG) minG = p.g
    if (p.g > maxG) maxG = p.g
    if (p.b < minB) minB = p.b
    if (p.b > maxB) maxB = p.b
  }
  const sr = maxR - minR
  const sg = maxG - minG
  const sb = maxB - minB
  if (sr >= sg && sr >= sb) return { channel: 'r', span: sr }
  if (sg >= sr && sg >= sb) return { channel: 'g', span: sg }
  return { channel: 'b', span: sb }
}

const averageBucket = (pixels: ColorSample[]): { rgb: RgbColor; count: number } => {
  let sr = 0
  let sg = 0
  let sb = 0
  let total = 0
  for (const p of pixels) {
    sr += p.r * p.count
    sg += p.g * p.count
    sb += p.b * p.count
    total += p.count
  }
  return { rgb: { r: Math.round(sr / total), g: Math.round(sg / total), b: Math.round(sb / total) }, count: total }
}

const splitWeightedBucket = (bucket: ColorSample[], channel: 'r' | 'g' | 'b'): [ColorSample[], ColorSample[]] => {
  bucket.sort((a, b) => a[channel] - b[channel])
  let total = 0
  for (const p of bucket) total += p.count
  const half = total / 2
  let acc = 0
  let splitIdx = 1
  for (let i = 0; i < bucket.length - 1; i++) {
    acc += bucket[i].count
    splitIdx = i + 1
    if (acc >= half) break
  }
  return [bucket.slice(0, splitIdx), bucket.slice(splitIdx)]
}

export const extractDominantColors = (rgba: Uint8ClampedArray, maxColors = 8): ExtractedColor[] => {
  const pixelCount = Math.floor(rgba.length / 4)
  if (pixelCount === 0 || maxColors <= 0) return []
  const stride = Math.max(1, Math.floor(pixelCount / 10000))
  const histogram = new Map<number, ColorSample>()
  let total = 0
  for (let i = 0; i < pixelCount; i += stride) {
    const offset = i * 4
    if (rgba[offset + 3] < 128) continue
    const r = rgba[offset]
    const g = rgba[offset + 1]
    const b = rgba[offset + 2]
    const key = (r << 16) | (g << 8) | b
    const prev = histogram.get(key)
    if (prev) prev.count += 1
    else histogram.set(key, { r, g, b, count: 1 })
    total += 1
  }
  if (total === 0) return []
  const buckets: ColorSample[][] = [Array.from(histogram.values())]
  while (buckets.length < maxColors) {
    let targetIdx = -1
    let bestSpan = 0
    let bestChannel: 'r' | 'g' | 'b' = 'r'
    for (let i = 0; i < buckets.length; i++) {
      if (buckets[i].length < 2) continue
      const { channel, span } = channelRange(buckets[i])
      if (span > bestSpan) {
        bestSpan = span
        bestChannel = channel
        targetIdx = i
      }
    }
    if (targetIdx === -1) break
    const bucket = buckets.splice(targetIdx, 1)[0]
    const [left, right] = splitWeightedBucket(bucket, bestChannel)
    buckets.push(left, right)
  }
  const merged = new Map<string, { rgb: RgbColor; count: number }>()
  for (const bucket of buckets) {
    const avg = averageBucket(bucket)
    const hex = rgbToHex(avg.rgb.r, avg.rgb.g, avg.rgb.b)
    const prev = merged.get(hex)
    merged.set(hex, prev ? { rgb: avg.rgb, count: prev.count + avg.count } : avg)
  }
  return Array.from(merged.entries())
    .sort((a, b) => b[1].count - a[1].count)
    .map(([hex, info]) => ({ hex, rgb: info.rgb, ratio: Math.round((info.count / total) * 1000) / 1000 }))
}
