import { z } from 'zod'
import { SITE_URLS } from '@/constant'

export type BiliVideoId = { kind: 'bvid'; value: string } | { kind: 'aid'; value: string }

export interface BiliCoverInfo {
  bvid: string
  aid: number
  title: string
  cover: string
  author: string
  desc: string
}

export interface NeteaseTrack {
  id: number
  name: string
  artists: string[]
  album: string
  pic: string
  audioUrl: string
  link: string
}

export type NeteaseQuery = { kind: 'id'; id: string } | { kind: 'search'; keyword: string }

const BiliViewSchema = z.object({
  code: z.number(),
  message: z.string(),
  data: z
    .object({
      bvid: z.string(),
      aid: z.number(),
      pic: z.string(),
      title: z.string(),
      desc: z.string(),
      owner: z.object({ name: z.string() }),
    })
    .optional(),
})

const CloudSearchSchema = z.object({
  result: z.object({
    songs: z
      .array(
        z.object({
          id: z.number(),
          name: z.string(),
          ar: z.array(z.object({ name: z.string() })),
          al: z.object({ name: z.string(), picUrl: z.string() }),
        }),
      )
      .optional(),
  }),
})

const SongDetailSchema = z.object({
  songs: z.array(
    z.object({
      id: z.number(),
      name: z.string(),
      artists: z.array(z.object({ name: z.string() })),
      album: z.object({ name: z.string(), picUrl: z.string() }),
    }),
  ),
})

const LyricSchema = z.object({
  lrc: z.object({ lyric: z.string() }).optional(),
})

export const normalizeHttpsUrl = (url: string): string => url.trim().replace(/^http:\/\//i, 'https://')

const buildAgentUrl = (targetUrl: string): string =>
  `${SITE_URLS.apiBase}utils/agent?url=${encodeURIComponent(targetUrl)}`

export const parseBiliVideoId = (input: string): BiliVideoId | null => {
  const trimmed = input.trim()
  if (!trimmed) return null
  const bvMatch = trimmed.match(/BV[0-9A-Za-z]{10}/)
  if (bvMatch) return { kind: 'bvid', value: bvMatch[0] }
  const avMatch = trimmed.match(/(?:^|\/|av)(\d{1,12})(?:$|[/?#])/i)
  if (avMatch) return { kind: 'aid', value: avMatch[1] }
  return null
}

export const parseNeteaseQuery = (input: string): NeteaseQuery | null => {
  const trimmed = input.trim()
  if (!trimmed) return null
  if (/^\d+$/.test(trimmed)) return { kind: 'id', id: trimmed }
  const urlMatch = trimmed.match(/music\.163\.com\/(?:#\/)?song(?:\?id=|\/)(\d+)/i)
  if (urlMatch) return { kind: 'id', id: urlMatch[1] }
  return { kind: 'search', keyword: trimmed }
}

export const parseBiliViewResponse = (payload: unknown): BiliCoverInfo => {
  const parsed = BiliViewSchema.safeParse(payload)
  if (!parsed.success) throw new Error('Bilibili 接口返回格式异常')
  if (parsed.data.code !== 0 || !parsed.data.data) throw new Error(parsed.data.message || '未查询到该视频')
  return {
    bvid: parsed.data.data.bvid,
    aid: parsed.data.data.aid,
    title: parsed.data.data.title,
    cover: normalizeHttpsUrl(parsed.data.data.pic),
    author: parsed.data.data.owner.name,
    desc: parsed.data.data.desc,
  }
}

const toNeteaseTrack = (id: number, name: string, artists: string[], album: string, picUrl: string): NeteaseTrack => ({
  id,
  name,
  artists,
  album,
  pic: normalizeHttpsUrl(picUrl),
  audioUrl: `https://music.163.com/song/media/outer/url?id=${id}.mp3`,
  link: `https://music.163.com/#/song?id=${id}`,
})

export const parseCloudSearchResponse = (payload: unknown): NeteaseTrack[] => {
  const parsed = CloudSearchSchema.safeParse(payload)
  if (!parsed.success) throw new Error('网易云搜索接口返回格式异常')
  return (parsed.data.result.songs ?? []).map((song) =>
    toNeteaseTrack(
      song.id,
      song.name,
      song.ar.map((a) => a.name),
      song.al.name,
      song.al.picUrl,
    ),
  )
}

export const parseSongDetailResponse = (payload: unknown): NeteaseTrack[] => {
  const parsed = SongDetailSchema.safeParse(payload)
  if (!parsed.success) throw new Error('网易云详情接口返回格式异常')
  return parsed.data.songs.map((song) =>
    toNeteaseTrack(
      song.id,
      song.name,
      song.artists.map((a) => a.name),
      song.album.name,
      song.album.picUrl,
    ),
  )
}

const fetchAgentJson = async (targetUrl: string): Promise<unknown> => {
  const res = await fetch(buildAgentUrl(targetUrl))
  if (!res.ok) throw new Error(`代理请求失败 (${res.status})`)
  return res.json()
}

export const fetchBiliCover = async (id: BiliVideoId): Promise<BiliCoverInfo> => {
  const param = id.kind === 'bvid' ? `bvid=${encodeURIComponent(id.value)}` : `aid=${encodeURIComponent(id.value)}`
  return parseBiliViewResponse(await fetchAgentJson(`https://api.bilibili.com/x/web-interface/view?${param}`))
}

export const searchNeteaseSongs = async (keyword: string): Promise<NeteaseTrack[]> => {
  const url = `https://music.163.com/api/cloudsearch/pc?s=${encodeURIComponent(keyword)}&type=1&page=0&limit=15`
  return parseCloudSearchResponse(await fetchAgentJson(url))
}

export const fetchNeteaseSongById = async (id: string): Promise<NeteaseTrack[]> => {
  const safeId = encodeURIComponent(id)
  const url = `https://music.163.com/api/song/detail/?id=${safeId}&ids=%5B${safeId}%5D`
  return parseSongDetailResponse(await fetchAgentJson(url))
}

export const fetchNeteaseLyric = async (id: number): Promise<string> => {
  const parsed = LyricSchema.safeParse(await fetchAgentJson(`https://music.163.com/api/song/lyric?id=${id}&lv=1`))
  if (!parsed.success || !parsed.data.lrc) return ''
  return parsed.data.lrc.lyric.trim()
}
