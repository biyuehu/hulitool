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
