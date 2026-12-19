import { setTheme } from 'mdui/functions/setTheme.js'
import { snackbar } from 'mdui/functions/snackbar.js'
import type { ThemePaletteId } from '@/core/theme'
import type { ThemeLayout } from '@/store'

export const TIP_MISSING_PARAM = '缺少必要参数'

export const copyContent = (content: string): void => {
  navigator.clipboard.writeText(content).then(
    () => snackbar({ message: '复制成功' }),
    () => snackbar({ message: '复制失败' }),
  )
}

export const tips = (message: string): void => {
  snackbar({ message, autoCloseDelay: 2500, queue: 'global' })
}

export const tipError = (message: string): void => {
  snackbar({
    message: `<span style="color:#d32f2f;font-weight:600">${message}</span>`,
    autoCloseDelay: 5000,
    closeable: true,
    queue: 'global',
  })
}

export const downloadImg = (imageBase64: string, filename: string): void => {
  const byteString = atob(imageBase64.split(',')[1])
  const ia = new Uint8Array(byteString.length)
  for (let i = 0; i < byteString.length; i++) ia[i] = byteString.charCodeAt(i)
  const url = window.URL.createObjectURL(
    new Blob([ia], { type: imageBase64.split(',')[0].split(':')[1].split(';')[0] }),
  )
  const a = document.createElement('a')
  a.download = filename
  a.href = url
  a.click()
  window.URL.revokeObjectURL(url)
}

export const setThemeLayout = (layout: ThemeLayout): void => setTheme(layout)

export const setThemePalette = (palette: ThemePaletteId): void => {
  document.documentElement.dataset.theme = palette
}
