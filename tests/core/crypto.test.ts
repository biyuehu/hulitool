import { describe, expect, test } from 'bun:test'
import { decryptText, encryptText, HASH_TYPES, hashText, LOCK_TYPES } from '@/core/crypto'

describe('crypto', () => {
  test('hashText produces known MD5 digest without key', () => {
    expect(hashText('hello', 'MD5', '')).toBe('5d41402abc4b2a76b9719d911017c592')
  })

  test('hashText produces known HmacSHA256 digest with key', () => {
    expect(hashText('hello', 'SHA256', 'secret')).toBe(
      '88aab3ede8d3adf94d26ab90d3bafd4a2083070c3bcce9c014ee04a443847c0b',
    )
  })

  test('hashText supports all declared HASH_TYPES', () => {
    for (const type of HASH_TYPES) expect(hashText('abc', type, '').length).toBeGreaterThan(0)
  })

  test('encryptText and decryptText roundtrip for all LOCK_TYPES', () => {
    for (const type of LOCK_TYPES) {
      const cipher = encryptText('romitool', type, 'k123')
      expect(decryptText(cipher, type, 'k123')).toBe('romitool')
    }
  })

  test('decryptText does not recover plaintext with wrong key across all LOCK_TYPES', () => {
    for (const type of LOCK_TYPES) {
      const cipher = encryptText('romitool', type, 'right-key')
      expect(decryptText(cipher, type, 'wrong-key')).not.toBe('romitool')
    }
  })

  test('decryptText returns empty string for malformed ciphertext', () => {
    for (const type of LOCK_TYPES) expect(decryptText('not-valid-ciphertext', type, 'k123')).toBe('')
  })
})
