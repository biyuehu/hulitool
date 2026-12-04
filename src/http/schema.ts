import { z } from 'zod'

export const HitokotoSchema = z.object({
  uuid: z.string(),
  msg: z.string(),
  msgOrigin: z.string().nullable(),
  from: z.string().nullable(),
  fromWho: z.string().nullable(),
  type: z.number(),
  likes: z.number(),
  public: z.boolean(),
  created: z.number(),
})

export const SeimgItemSchema = z.object({
  author: z.string(),
  height: z.number(),
  pid: z.number(),
  r18: z.boolean(),
  tags: z.array(z.string()),
  title: z.string(),
  type: z.string(),
  uid: z.number(),
  url: z.string(),
  width: z.number(),
})

export const SeimgSchema = z.array(SeimgItemSchema)

export const McskinSchema = z.object({
  skin: z.string(),
  cape: z.string().nullable().optional(),
})

export const MotdSchema = z.object({
  motd: z.string(),
  online: z.boolean(),
  players_max: z.number(),
  players_online: z.number(),
  version: z.string(),
})

export const ViewSchema = z.object({
  count: z.number(),
  slug: z.string(),
})

export type HitokotoData = z.infer<typeof HitokotoSchema>
export type SeimgItem = z.infer<typeof SeimgItemSchema>
export type SeimgData = z.infer<typeof SeimgSchema>
export type McskinData = z.infer<typeof McskinSchema>
export type MotdData = z.infer<typeof MotdSchema>
export type ViewData = z.infer<typeof ViewSchema>
