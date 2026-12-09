import { describe, expect, test } from 'bun:test'
import { parseJwt, verifyJwtHs256 } from '@/core/jwt'

const SAMPLE_JWT =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c'

describe('jwt', () => {
  test('parseJwt decodes header, payload, and no_exp status', () => {
    const res = parseJwt(SAMPLE_JWT, 1700000000)
    if (!res.ok) throw new Error('expected valid jwt')
    expect(res.header.alg).toBe('HS256')
    expect(res.payload.name).toBe('John Doe')
    expect(res.timing.status).toBe('no_exp')
  })

  test('parseJwt reports valid, expired, and not_yet_valid states', () => {
    const header = btoa('{"alg":"HS256"}').replace(/=/g, '')
    const payload = btoa('{"nbf":100,"exp":200}').replace(/=/g, '')
    const tok = `${header}.${payload}.sig`
    const early = parseJwt(tok, 50)
    const active = parseJwt(tok, 150)
    const late = parseJwt(tok, 250)
    if (!early.ok || !active.ok || !late.ok) throw new Error('expected valid jwt')
    expect(early.timing.status).toBe('not_yet_valid')
    expect(active.timing.status).toBe('valid')
    expect(late.timing.status).toBe('expired')
  })

  test('verifyJwtHs256 validates matching and mismatching secrets', () => {
    expect(verifyJwtHs256(SAMPLE_JWT, 'your-256-bit-secret')).toBe(true)
    expect(verifyJwtHs256(SAMPLE_JWT, 'wrong-secret')).toBe(false)
  })

  test('parseJwt rejects malformed tokens', () => {
    expect(parseJwt('not-a-jwt', 0).ok).toBe(false)
  })
})
