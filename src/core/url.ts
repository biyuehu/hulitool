export interface QueryParam {
  key: string
  value: string
}

export type UrlQueryParseResult = {
  ok: true
  base: string
  hash: string
  params: QueryParam[]
}

export const parseUrlQuery = (raw: string): UrlQueryParseResult => {
  const trimmed = raw.trim()
  if (trimmed.length === 0) return { ok: true, base: '', hash: '', params: [] }
  const hashIdx = trimmed.indexOf('#')
  const withoutHash = hashIdx >= 0 ? trimmed.slice(0, hashIdx) : trimmed
  const hash = hashIdx >= 0 ? trimmed.slice(hashIdx) : ''
  const qIdx = withoutHash.indexOf('?')
  if (qIdx === -1 && !withoutHash.includes('://') && !withoutHash.startsWith('/')) {
    const params: QueryParam[] = []
    for (const [key, value] of new URLSearchParams(withoutHash).entries()) params.push({ key, value })
    return { ok: true, base: '', hash, params }
  }
  const base = qIdx >= 0 ? withoutHash.slice(0, qIdx) : withoutHash
  const queryStr = qIdx >= 0 ? withoutHash.slice(qIdx + 1) : ''
  const params: QueryParam[] = []
  for (const [key, value] of new URLSearchParams(queryStr).entries()) params.push({ key, value })
  return { ok: true, base, hash, params }
}

export const buildUrlQuery = (base: string, hash: string, params: QueryParam[]): string => {
  const search = new URLSearchParams()
  for (const item of params) {
    if (item.key.length > 0 || item.value.length > 0) search.append(item.key, item.value)
  }
  const qs = search.toString()
  if (!base) return `${qs ? `?${qs}` : ''}${hash}`
  return `${base}${qs ? `?${qs}` : ''}${hash}`
}
