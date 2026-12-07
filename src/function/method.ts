import mdui from 'mdui'
import type { obj } from './interface'

export const copyContent = (_proxy: obj, content: string): void => {
  navigator.clipboard.writeText(content).then(
    () => mdui.snackbar('复制成功'),
    () => mdui.snackbar('复制失败'),
  )
}

export const tips = (code: number | string, color?: string): void => {
  const msgMap: Record<number, string> = { 1: '缺少必要参数!', 2: '参数错误!', 3: '接口错误' }
  const msg = typeof code === 'number' ? (msgMap[code] ?? code) : code
  mdui.snackbar(color ? `<span style="color:${color}">${msg}</span>` : String(msg))
}

export const generateRandomString = (length: number): string => {
  const chars = 'ABCDEFGHIJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz123456789'
  return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}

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

export const setThemeLayout = (classList: DOMTokenList, layout: string): void => {
  classList.remove('mdui-theme-layout-auto', 'mdui-theme-layout-light', 'mdui-theme-layout-dark')
  classList.add(
    layout === 'auto'
      ? 'mdui-theme-layout-auto'
      : layout === 'dark'
        ? 'mdui-theme-layout-dark'
        : 'mdui-theme-layout-light',
  )
}
