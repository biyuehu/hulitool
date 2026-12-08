const RANDOM_CHARS = 'ABCDEFGHIJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz123456789'
const HEX_CHARS = '0123456789ABCDEF'

export const generateRandomString = (length: number): string =>
  Array.from({ length }, () => RANDOM_CHARS[Math.floor(Math.random() * RANDOM_CHARS.length)]).join('')

export const randomColor = (): string =>
  `#${Array.from({ length: 6 }, () => HEX_CHARS[Math.floor(Math.random() * 16)]).join('')}`
