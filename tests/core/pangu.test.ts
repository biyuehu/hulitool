import { describe, expect, test } from 'bun:test'
import { formatPangu, spacingText } from '@/core/pangu'

describe('pangu', () => {
  test('inserts spaces between CJK and Latin letters or digits', () => {
    expect(spacingText('使用Vue3和TypeScript开发')).toBe('使用 Vue3 和 TypeScript 开发')
    expect(spacingText('今天是2026年12月17日')).toBe('今天是 2026 年 12 月 17 日')
    expect(spacingText('花了$100元买了100%纯棉')).toBe('花了 $100 元买了 100% 纯棉')
  })

  test('handles brackets, quotes, and inline code without inner padding', () => {
    expect(spacingText('请参考(README)文件')).toBe('请参考 (README) 文件')
    expect(spacingText('使用`npm install`安装')).toBe('使用 `npm install` 安装')
    expect(spacingText('他说"Hello"后离开')).toBe('他说 "Hello" 后离开')
  })

  test('is idempotent and leaves pure ASCII or already spaced text unchanged', () => {
    const sample = 'Pure ASCII text 123 (test)'
    expect(spacingText(sample)).toBe(sample)
    const once = spacingText('中文English混合123测试')
    expect(spacingText(once)).toBe(once)
  })

  test('counts added spaces accurately', () => {
    const res = formatPangu('盘古之白Pangu测试')
    expect(res.text).toBe('盘古之白 Pangu 测试')
    expect(res.addedSpaces).toBe(2)
  })
})
