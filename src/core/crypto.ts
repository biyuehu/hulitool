import CryptoJS from 'crypto-js'

const HASH_FN_MAP = {
  MD5: CryptoJS.MD5,
  SHA1: CryptoJS.SHA1,
  SHA224: CryptoJS.SHA224,
  SHA256: CryptoJS.SHA256,
  SHA384: CryptoJS.SHA384,
  SHA512: CryptoJS.SHA512,
  SHA3: CryptoJS.SHA3,
  RIPEMD160: CryptoJS.RIPEMD160,
} as const

const HMAC_FN_MAP = {
  MD5: CryptoJS.HmacMD5,
  SHA1: CryptoJS.HmacSHA1,
  SHA224: CryptoJS.HmacSHA224,
  SHA256: CryptoJS.HmacSHA256,
  SHA384: CryptoJS.HmacSHA384,
  SHA512: CryptoJS.HmacSHA512,
  SHA3: CryptoJS.HmacSHA3,
  RIPEMD160: CryptoJS.HmacRIPEMD160,
} as const

export type HashType = keyof typeof HASH_FN_MAP
export const HASH_TYPES = Object.keys(HASH_FN_MAP) as HashType[]

export const hashText = (code: string, hashType: HashType, hashKey: string): string =>
  (hashKey.length > 0 ? HMAC_FN_MAP[hashType](code, hashKey) : HASH_FN_MAP[hashType](code)).toString()

export const LOCK_TYPES = ['AES', 'DES', 'Rabbit', 'RC4', 'RC4Drop', 'TripleDES'] as const
export type LockType = (typeof LOCK_TYPES)[number]

export const encryptText = (code: string, lockType: LockType, lockKey: string): string =>
  CryptoJS[lockType].encrypt(code, lockKey).toString()

export const decryptText = (code: string, lockType: LockType, lockKey: string): string => {
  try {
    return CryptoJS[lockType].decrypt(code, lockKey).toString(CryptoJS.enc.Utf8)
  } catch {
    return ''
  }
}
