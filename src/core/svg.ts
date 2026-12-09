export type SvgOptimizeResult =
  | { ok: true; svg: string; originalBytes: number; optimizedBytes: number; savedPercent: number }
  | { ok: false; error: string }

const byteLength = (text: string): number => new TextEncoder().encode(text).length

export const optimizeSvg = (raw: string): SvgOptimizeResult => {
  const trimmed = raw.trim()
  if (trimmed.length === 0) return { ok: false, error: '请输入 SVG 内容' }
  if (!/<svg[\s>]/i.test(trimmed) || !/<\/svg>/i.test(trimmed)) {
    return { ok: false, error: '未检测到有效的 <svg> 根标签' }
  }
  const originalBytes = byteLength(raw)
  const cleaned = trimmed
    .replace(/<\?xml[\s\S]*?\?>/gi, '')
    .replace(/<!DOCTYPE[\s\S]*?>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<metadata[\s\S]*?<\/metadata>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\s+(?:xmlns:)?(?:inkscape|sodipodi|sketch)(?::[a-z0-9_-]+)?\s*=\s*(?:"[^"]*"|'[^']*')/gi, '')
    .replace(/\s+(?:href|xlink:href)\s*=\s*(?:"javascript:[^"]*"|'javascript:[^']*')/gi, '')
    .replace(/>\s+</g, '><')
    .replace(/\s{2,}/g, ' ')
    .trim()
  const optimizedBytes = byteLength(cleaned)
  const savedPercent =
    originalBytes > 0 ? Math.max(0, Math.round(((originalBytes - optimizedBytes) / originalBytes) * 1000) / 10) : 0
  return { ok: true, svg: cleaned, originalBytes, optimizedBytes, savedPercent }
}
