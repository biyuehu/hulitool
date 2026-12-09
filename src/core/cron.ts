import { Cron } from 'croner'

export interface CronRunItem {
  iso: string
  formatted: string
}

export type CronPreviewResult = { ok: true; runs: CronRunItem[]; description: string } | { ok: false; error: string }

const formatInZone = (date: Date, timeZone: string): string =>
  new Intl.DateTimeFormat('zh-CN', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    weekday: 'short',
    hour12: false,
  }).format(date)

const FIELD_NAMES_5 = ['分', '时', '日', '月', '周']
const FIELD_NAMES_6 = ['秒', '分', '时', '日', '月', '周']

const describeField = (name: string, token: string): string => {
  if (token === '*') return `每${name}`
  if (token.startsWith('*/')) return `每 ${token.slice(2)} ${name}`
  return `${name}=${token}`
}

export const describeCron = (expr: string): string => {
  const parts = expr.trim().split(/\s+/)
  if (parts.length !== 5 && parts.length !== 6) return `自定义 Cron (${parts.length} 段)`
  const names = parts.length === 6 ? FIELD_NAMES_6 : FIELD_NAMES_5
  return parts.map((p, idx) => describeField(names[idx], p)).join('，')
}

export const previewCronRuns = (expr: string, count: number, timeZone: string, startAt: Date): CronPreviewResult => {
  const trimmed = expr.trim()
  if (trimmed.length === 0) return { ok: false, error: '请输入 Cron 表达式' }
  try {
    const job = new Cron(trimmed, { timezone: timeZone })
    const dates = job.nextRuns(count, startAt)
    return {
      ok: true,
      description: describeCron(trimmed),
      runs: dates.map((d) => ({ iso: d.toISOString(), formatted: formatInZone(d, timeZone) })),
    }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) }
  }
}
