import type { z } from 'zod'
import type { obj } from '../function'
import {
  type HitokotoData,
  HitokotoSchema,
  type McskinData,
  McskinSchema,
  type MotdData,
  MotdSchema,
  type SeimgData,
  SeimgSchema,
  type ViewData,
  ViewSchema,
} from './schema'

export * from './schema'

const API_BASE = 'https://i.arimuraromi.com/api/'

async function fetchJson<T>(url: string, schema: z.ZodType<T>, init: RequestInit): Promise<T> {
  const res = await fetch(url, init)
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${url}`)
  return schema.parse(await res.json())
}

export const getHitokoto = (): Promise<HitokotoData> => fetchJson(`${API_BASE}hitokoto`, HitokotoSchema, {})

export const getSeimg = (params: { limit?: number; tag?: string; r18?: number }): Promise<SeimgData> => {
  const query = new URLSearchParams()
  if (params.limit !== void 0) query.set('limit', String(params.limit))
  if (params.tag) query.set('tag', params.tag)
  if (params.r18 !== void 0) query.set('r18', String(params.r18))
  const qs = query.toString()
  return fetchJson(`${API_BASE}seimg${qs ? `?${qs}` : ''}`, SeimgSchema, {})
}

export const getMcmotd = (data: obj): Promise<MotdData> => {
  const host = encodeURIComponent(String(data.host ?? ''))
  return fetchJson(
    `${API_BASE}utils/${data.type === 'be' ? 'motdbe' : 'motd'}/${host}${data.port ? `/${data.port}` : ''}`,
    MotdSchema,
    {},
  )
}

export const getMcskin = (data: obj): Promise<McskinData> =>
  fetchJson(`${API_BASE}utils/mcskin/${encodeURIComponent(String(data.name ?? ''))}`, McskinSchema, {})

export const getStat = async (id: string, isQuery: boolean): Promise<ViewData | undefined> => {
  const url = `${API_BASE}utils/view/${encodeURIComponent(id)}`
  if (isQuery) return fetchJson(url, ViewSchema, {})
  const res = await fetch(url, { method: 'POST' })
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${url}`)
}
