const pad = (n: number): string => (n < 10 ? `0${n}` : String(n))

export const formatTimestamp = (timestamp: string): string => {
  const date = new Date(Number(timestamp) * (timestamp.length === 10 ? 1000 : 1))
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

export const parseTimestamp = (timeStr: string): string => String(Math.floor(new Date(timeStr).getTime() / 1000))

export interface TimestampDetails {
  ok: true
  seconds: number
  millis: number
  local: string
  utc: string
  iso: string
  tokyo: string
  newYork: string
  relative: string
}

export type TimestampInspectResult = TimestampDetails | { ok: false; error: string }

const formatZone = (date: Date, timeZone: string): string =>
  new Intl.DateTimeFormat('zh-CN', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date)

const formatRelative = (targetMs: number, nowMs: number): string => {
  const diffSec = Math.round((targetMs - nowMs) / 1000)
  const abs = Math.abs(diffSec)
  if (abs < 5) return '刚刚'
  const suffix = diffSec >= 0 ? '后' : '前'
  if (abs < 60) return `${abs} 秒${suffix}`
  if (abs < 3600) return `${Math.floor(abs / 60)} 分钟${suffix}`
  if (abs < 86400) return `${Math.floor(abs / 3600)} 小时${suffix}`
  return `${Math.floor(abs / 86400)} 天${suffix}`
}

export const inspectTimestamp = (raw: string, nowMs: number): TimestampInspectResult => {
  const trimmed = raw.trim()
  if (trimmed.length === 0) return { ok: false, error: '请输入时间戳或日期时间' }
  const isNumeric = /^-?\d+$/.test(trimmed)
  const date = isNumeric
    ? new Date(Number(trimmed) * (trimmed.replace('-', '').length <= 10 ? 1000 : 1))
    : new Date(trimmed)
  if (Number.isNaN(date.getTime())) return { ok: false, error: '无法解析的时间格式' }
  const millis = date.getTime()
  return {
    ok: true,
    seconds: Math.floor(millis / 1000),
    millis,
    local: formatTimestamp(String(millis)),
    utc: formatZone(date, 'UTC'),
    iso: date.toISOString(),
    tokyo: formatZone(date, 'Asia/Tokyo'),
    newYork: formatZone(date, 'America/New_York'),
    relative: formatRelative(millis, nowMs),
  }
}

export const batchConvertTimestamps = (input: string): string =>
  input
    .split(/\r?\n/)
    .map((line) => {
      const trimmed = line.trim()
      if (trimmed.length === 0) return ''
      if (/^-?\d+$/.test(trimmed)) return `${trimmed} -> ${formatTimestamp(trimmed)}`
      const ts = parseTimestamp(trimmed)
      return ts === 'NaN' ? `${trimmed} -> 无效时间` : `${trimmed} -> ${ts}`
    })
    .join('\n')
