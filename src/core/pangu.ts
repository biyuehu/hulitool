const CJK =
  '\\u2e80-\\u2eff\\u2f00-\\u2fdf\\u3040-\\u309f\\u30a0-\\u30ff\\u3100-\\u312f\\u3200-\\u32ff\\u3400-\\u4dbf\\u4e00-\\u9fff\\uf900-\\ufaff'

const ANY_CJK = new RegExp(`[${CJK}]`)
const CJK_LEFT_BRACKET = new RegExp(`([${CJK}])([(\\[{<])`, 'g')
const RIGHT_BRACKET_CJK = new RegExp(`([)\\]}>])([${CJK}])`, 'g')
const CJK_ANS = new RegExp(`([${CJK}])([A-Za-z0-9@#\\$%\\^&\\*_=+\\\\|/~])`, 'g')
const ANS_CJK = new RegExp(`([A-Za-z0-9!%\\$%\\^&\\*_=+\\\\|/;:,\\.?~])([${CJK}])`, 'g')
const CJK_QUOTE = new RegExp(`([${CJK}])(["'\`])`, 'g')
const QUOTE_CJK = new RegExp(`(["'\`])([${CJK}])`, 'g')
const FIX_QUOTE = /(["'`])\s*(.+?)\s*(["'`])/g
const FIX_BRACKET = /([([{<])\s*(.+?)\s*([)\]}>])/g
const CJK_HASH = new RegExp(`([${CJK}])(#(\\S+))`, 'g')
const HASH_CJK = new RegExp(`((\\S+)#)([${CJK}])`, 'g')

export interface PanguResult {
  text: string
  addedSpaces: number
}

export const spacingText = (text: string): string => {
  if (!ANY_CJK.test(text)) return text
  return text
    .replace(CJK_QUOTE, '$1 $2')
    .replace(QUOTE_CJK, '$1 $2')
    .replace(FIX_QUOTE, '$1$2$3')
    .replace(CJK_LEFT_BRACKET, '$1 $2')
    .replace(RIGHT_BRACKET_CJK, '$1 $2')
    .replace(FIX_BRACKET, '$1$2$3')
    .replace(CJK_HASH, '$1 $2')
    .replace(HASH_CJK, '$1 $3')
    .replace(CJK_ANS, '$1 $2')
    .replace(ANS_CJK, '$1 $2')
}

export const formatPangu = (text: string): PanguResult => {
  const spaced = spacingText(text)
  const countSpaces = (s: string): number => (s.match(/ /g) ?? []).length
  return {
    text: spaced,
    addedSpaces: Math.max(0, countSpaces(spaced) - countSpaces(text)),
  }
}
