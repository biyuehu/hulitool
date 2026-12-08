const pad = (n: number): string => (n < 10 ? `0${n}` : String(n))

export const formatTimestamp = (timestamp: string): string => {
  const date = new Date(Number(timestamp) * (timestamp.length === 10 ? 1000 : 1))
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

export const parseTimestamp = (timeStr: string): string => String(Math.floor(new Date(timeStr).getTime() / 1000))
