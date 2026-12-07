import { setTheme } from 'mdui/functions/setTheme.js'
import { snackbar } from 'mdui/functions/snackbar.js'

export const copyContent = (content: string): void =>
  ((_) => void 0)(
    navigator.clipboard.writeText(content).then(
      () => snackbar({ message: '复制成功' }),
      () => snackbar({ message: '复制失败' }),
    ),
  )

export const tips = (code: number | string, _color?: string): void =>
  ((_) => void 0)(
    snackbar({
      message: String(
        typeof code === 'number' ? ({ 1: '缺少必要参数!', 2: '参数错误!', 3: '接口错误' }[code] ?? code) : code,
      ),
    }),
  )

export const generateRandomString = (length: number): string =>
  ((chars) => Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join(''))(
    'ABCDEFGHIJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz123456789',
  )

export const randomColor = (): string =>
  `#${Array.from({ length: 6 }, () => '0123456789ABCDEF'[Math.floor(Math.random() * 16)]).join('')}`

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

export const setThemeLayout = (_classList: DOMTokenList, layout: string): void =>
  setTheme(layout === 'auto' ? 'auto' : layout === 'dark' ? 'dark' : 'light')
