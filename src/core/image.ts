export interface CropRect {
  sx: number
  sy: number
  sw: number
  sh: number
}

export const computeAspectCropRect = (srcW: number, srcH: number, ratioW: number, ratioH: number): CropRect => {
  if (ratioW <= 0 || ratioH <= 0 || srcW <= 0 || srcH <= 0) return { sx: 0, sy: 0, sw: srcW, sh: srcH }
  const targetRatio = ratioW / ratioH
  const srcRatio = srcW / srcH
  if (srcRatio > targetRatio) {
    const sw = Math.round(srcH * targetRatio)
    return { sx: Math.round((srcW - sw) / 2), sy: 0, sw, sh: srcH }
  }
  const sh = Math.round(srcW / targetRatio)
  return { sx: 0, sy: Math.round((srcH - sh) / 2), sw: srcW, sh }
}

export const computeScaledHeight = (srcW: number, srcH: number, targetW: number): number =>
  srcW > 0 && targetW > 0 ? Math.max(1, Math.round((targetW * srcH) / srcW)) : srcH

export const computeScaledWidth = (srcW: number, srcH: number, targetH: number): number =>
  srcH > 0 && targetH > 0 ? Math.max(1, Math.round((targetH * srcW) / srcH)) : srcW

export const formatBytes = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}
