import type { z } from 'zod'
import { SITE_URLS } from '@/constant'
import {
  type HitokotoData,
  HitokotoSchema,
  type McskinData,
  McskinSchema,
  type MotdData,
  MotdSchema,
  type SeximgData,
  SeximgSchema,
} from './schema'

export * from './schema'

const API_BASE = SITE_URLS.apiBase

export class HttpError extends Error {
  public readonly status: number
  public readonly url: string

  public constructor(status: number, url: string) {
    super(`HTTP ${status}: ${url}`)
    this.name = 'HttpError'
    this.status = status
    this.url = url
  }
}

async function fetchJson<T>(url: string, schema: z.ZodType<T>, init: RequestInit): Promise<T> {
  const res = await fetch(url, init)
  if (!res.ok) throw new HttpError(res.status, url)
  return schema.parse(await res.json())
}

export const getHitokoto = (): Promise<HitokotoData> => fetchJson(`${API_BASE}hitokoto`, HitokotoSchema, {})

export const getSeximg = (params: { limit?: number; tag?: string; r18?: number }): Promise<SeximgData> => {
  const query = new URLSearchParams()
  if (params.limit !== void 0) query.set('limit', String(params.limit))
  if (params.tag) query.set('tag', params.tag)
  if (params.r18 !== void 0) query.set('r18', String(params.r18))
  const qs = query.toString()
  return fetchJson(`${API_BASE}seimg${qs ? `?${qs}` : ''}`, SeximgSchema, {})
}

export const getMcmotd = (data: { type: string; host: string; port?: string | number }): Promise<MotdData> =>
  fetchJson(
    `${API_BASE}utils/${data.type === 'be' ? 'motdbe' : 'motd'}/${encodeURIComponent(String(data.host ?? ''))}${data.port ? `/${data.port}` : ''}`,
    MotdSchema,
    {},
  )

export const getMcskin = (data: { name: string }): Promise<McskinData> =>
  fetchJson(`${API_BASE}utils/mcskin/${encodeURIComponent(String(data.name ?? ''))}`, McskinSchema, {})
