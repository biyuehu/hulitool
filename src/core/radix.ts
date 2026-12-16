import { type Outcome, tryOutcome } from './outcome'

export type RadixBase = 2 | 8 | 10 | 16 | number

export interface BitRepresentationResult {
  bitWidth: number
  signMagnitude: Outcome<string, string>
  onesComplement: Outcome<string, string>
  twosComplement: Outcome<string, string>
}

export interface RadixConversionResult {
  sign: '-' | ''
  normalizedValue: string
  radix: number
  binary: string
  octal: string
  decimal: string
  hex: string
  customBase: number
  customValue: string
  bitLength: number
}

const DIGITS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'

export const validateRadix = (base: number): Outcome<number, string> => {
  if (!Number.isInteger(base) || base < 2 || base > 62) {
    return { ok: false, error: '进制必须在 2 到 62 之间' }
  }
  return { ok: true, value: base }
}

const stripUnderscores = (raw: string): string => raw.replace(/[\s_]/g, '')

const digitValue = (ch: string, radix: number): number => {
  const idx = DIGITS.indexOf(ch)
  if (idx < 0 || idx >= radix) {
    throw new Error(`字符 "${ch}" 不属于 ${radix} 进制合法字符集`)
  }
  return idx
}

export const parseRadixToBigInt = (rawInput: string, fromBase: number): Outcome<bigint, string> =>
  tryOutcome(() => {
    const baseCheck = validateRadix(fromBase)
    if (!baseCheck.ok) throw new Error(baseCheck.error)
    const base = baseCheck.value

    let text = stripUnderscores(rawInput).trim()
    if (!text) throw new Error('请输入待转换的数值')

    let sign: 1n | -1n = 1n
    if (text.startsWith('+') || text.startsWith('-')) {
      if (text.startsWith('-')) sign = -1n
      text = text.slice(1)
    }

    const lower = text.toLowerCase()
    if (base === 16 && lower.startsWith('0x')) text = text.slice(2)
    else if (base === 2 && lower.startsWith('0b')) text = text.slice(2)
    else if (base === 8 && lower.startsWith('0o')) text = text.slice(2)

    if (!text) throw new Error('缺少有效数字位')

    const b = BigInt(base)
    let acc = 0n
    for (const ch of text) {
      acc = acc * b + BigInt(digitValue(ch, base))
    }

    return acc === 0n ? 0n : sign * acc
  })

export const formatBigIntToRadix = (value: bigint, toBase: number, uppercaseHex = true): Outcome<string, string> =>
  tryOutcome(() => {
    const baseCheck = validateRadix(toBase)
    if (!baseCheck.ok) throw new Error(baseCheck.error)
    const base = baseCheck.value

    if (value === 0n) return '0'
    const negative = value < 0n
    let absVal = negative ? -value : value
    const b = BigInt(base)
    const chars: string[] = []

    while (absVal > 0n) {
      const rem = Number(absVal % b)
      chars.push(DIGITS[rem] ?? '')
      absVal /= b
    }

    const body = chars.reverse().join('')
    const formattedBody = toBase <= 36 && !uppercaseHex ? body.toLowerCase() : body
    return negative ? `-${formattedBody}` : formattedBody
  })

const groupEvery = (str: string, size: number, sep = ' '): string => {
  if (str.length <= size) return str
  const parts: string[] = []
  for (let i = str.length; i > 0; i -= size) {
    parts.push(str.slice(Math.max(0, i - size), i))
  }
  return parts.reverse().join(sep)
}

export const convertRadix = (
  rawInput: string,
  fromBase: number,
  customBase: number,
  options?: { grouped?: boolean; uppercaseHex?: boolean },
): Outcome<RadixConversionResult, string> => {
  const parsed = parseRadixToBigInt(rawInput, fromBase)
  if (!parsed.ok) return parsed

  const val = parsed.value
  const grouped = options?.grouped ?? true
  const uppercaseHex = options?.uppercaseHex ?? true

  const binOut = formatBigIntToRadix(val, 2, uppercaseHex)
  const octOut = formatBigIntToRadix(val, 8, uppercaseHex)
  const decOut = formatBigIntToRadix(val, 10, uppercaseHex)
  const hexOut = formatBigIntToRadix(val, 16, uppercaseHex)
  const customOut = formatBigIntToRadix(val, customBase, uppercaseHex)

  if (!binOut.ok) return binOut
  if (!octOut.ok) return octOut
  if (!decOut.ok) return decOut
  if (!hexOut.ok) return hexOut
  if (!customOut.ok) return customOut

  const absVal = val < 0n ? -val : val
  const bitLength = absVal === 0n ? 1 : absVal.toString(2).length

  const applyGroup = (s: string, step: number): string => {
    if (!grouped) return s
    if (s.startsWith('-')) return `-${groupEvery(s.slice(1), step)}`
    return groupEvery(s, step)
  }

  return {
    ok: true,
    value: {
      sign: val < 0n ? '-' : '',
      normalizedValue: decOut.value,
      radix: fromBase,
      binary: applyGroup(binOut.value, 4),
      octal: applyGroup(octOut.value, 3),
      decimal: applyGroup(decOut.value, 3),
      hex: applyGroup(hexOut.value, 4),
      customBase,
      customValue: customOut.value,
      bitLength,
    },
  }
}

export const resolveAutoBitWidth = (value: bigint): number => {
  for (const width of [8, 16, 32, 64]) {
    const half = 1n << BigInt(width - 1)
    if (value >= -half && value < half) return width
  }
  const bits = (value < 0n ? -value - 1n : value).toString(2).length + 1
  return Math.ceil(bits / 8) * 8
}

export const computeBitRepresentations = (
  value: bigint,
  bitWidth: number,
  grouped: boolean,
): BitRepresentationResult => {
  const formatBits = (raw: string): string => (grouped ? groupEvery(raw, 4) : raw)
  const half = 1n << BigInt(bitWidth - 1)
  const maxSigned = half - 1n
  const minSigned = -half
  const mask = (1n << BigInt(bitWidth)) - 1n
  const absVal = value < 0n ? -value : value

  const signMagnitude: Outcome<string, string> =
    absVal > maxSigned
      ? { ok: false, error: `超出 ${bitWidth} 位原码范围 [-${maxSigned}, ${maxSigned}]` }
      : {
          ok: true,
          value: formatBits((value < 0n ? half + absVal : absVal).toString(2).padStart(bitWidth, '0')),
        }

  const onesComplement: Outcome<string, string> =
    absVal > maxSigned
      ? { ok: false, error: `超出 ${bitWidth} 位反码范围 [-${maxSigned}, ${maxSigned}]` }
      : {
          ok: true,
          value: formatBits((value < 0n ? mask - absVal : absVal).toString(2).padStart(bitWidth, '0')),
        }

  const twosComplement: Outcome<string, string> =
    value < minSigned || value > maxSigned
      ? { ok: false, error: `超出 ${bitWidth} 位补码范围 [${minSigned}, ${maxSigned}]` }
      : {
          ok: true,
          value: formatBits(
            (value < 0n ? (1n << BigInt(bitWidth)) + value : value).toString(2).padStart(bitWidth, '0'),
          ),
        }

  return {
    bitWidth,
    signMagnitude,
    onesComplement,
    twosComplement,
  }
}
