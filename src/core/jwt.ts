import CryptoJS from 'crypto-js'
import { Base64 } from 'js-base64'

export interface JwtTiming {
  iat: string | null
  nbf: string | null
  exp: string | null
  status: 'valid' | 'expired' | 'not_yet_valid' | 'no_exp'
  diffSeconds: number | null
}

export type JwtParseResult =
  | {
      ok: true
      header: Record<string, unknown>
      payload: Record<string, unknown>
      signature: string
      headerPretty: string
      payloadPretty: string
      timing: JwtTiming
    }
  | { ok: false; error: string }

const normalizeBase64Url = (input: string): string => {
  const base64 = input.replace(/-/g, '+').replace(/_/g, '/')
  const pad = base64.length % 4
  return pad === 0 ? base64 : base64 + '='.repeat(4 - pad)
}

const toBase64Url = (wordArray: CryptoJS.lib.WordArray): string =>
  CryptoJS.enc.Base64.stringify(wordArray).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

const formatEpoch = (val: unknown): string | null =>
  typeof val === 'number' && Number.isFinite(val) ? new Date(val * 1000).toLocaleString() : null

const computeTiming = (payload: Record<string, unknown>, nowSeconds: number): JwtTiming => {
  const iat = formatEpoch(payload.iat)
  const nbf = formatEpoch(payload.nbf)
  const exp = formatEpoch(payload.exp)
  if (typeof payload.nbf === 'number' && nowSeconds < payload.nbf) {
    return { iat, nbf, exp, status: 'not_yet_valid', diffSeconds: Math.ceil(payload.nbf - nowSeconds) }
  }
  if (typeof payload.exp === 'number') {
    const diff = Math.floor(payload.exp - nowSeconds)
    return { iat, nbf, exp, status: diff >= 0 ? 'valid' : 'expired', diffSeconds: diff }
  }
  return { iat, nbf, exp, status: 'no_exp', diffSeconds: null }
}

export const parseJwt = (token: string, nowSeconds: number): JwtParseResult => {
  const parts = token.trim().split('.')
  if (parts.length !== 3 || !parts[0] || !parts[1]) {
    return { ok: false, error: 'JWT 格式无效：必须包含三段由点号分隔的内容' }
  }
  try {
    const header = JSON.parse(Base64.decode(normalizeBase64Url(parts[0]))) as Record<string, unknown>
    const payload = JSON.parse(Base64.decode(normalizeBase64Url(parts[1]))) as Record<string, unknown>
    return {
      ok: true,
      header,
      payload,
      signature: parts[2],
      headerPretty: JSON.stringify(header, null, 2),
      payloadPretty: JSON.stringify(payload, null, 2),
      timing: computeTiming(payload, nowSeconds),
    }
  } catch (err) {
    return { ok: false, error: `JWT 解码失败：${err instanceof Error ? err.message : String(err)}` }
  }
}

export const verifyJwtHs256 = (token: string, secret: string): boolean => {
  const parts = token.trim().split('.')
  if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) return false
  const expected = toBase64Url(CryptoJS.HmacSHA256(`${parts[0]}.${parts[1]}`, secret))
  return expected === parts[2]
}
