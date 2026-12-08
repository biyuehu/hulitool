import dayjs from 'dayjs'

const TOTAL_AGE = 80
const ONE_BLOCK_HOUR = 24 * 72
const HAVE_CHILDREN_AGE = 28

export interface LifeDateSummary {
  year: number
  month: number
  week: number
  day: number
  hour: number
  minute: number
  second: number
}

export interface LifeDateStats {
  past: LifeDateSummary
  have: LifeDateSummary
}

export interface LifeBlockStats {
  blockArr: { type: string }[]
  length: {
    past: number
    sleep: number
    work: number
    baby: number
    parents: number
    surplus: number
  }
}

export const countLifeDate = (time: Date, now: Date): LifeDateStats => {
  const date = dayjs(time)
  const thisDay = dayjs(now)
  const deathDate = date.add(TOTAL_AGE, 'year')
  return {
    past: {
      year: thisDay.diff(date, 'year'),
      month: thisDay.diff(date, 'month'),
      week: thisDay.diff(date, 'week'),
      day: thisDay.diff(date, 'day'),
      hour: thisDay.diff(date, 'hour'),
      minute: thisDay.diff(date, 'minute'),
      second: thisDay.diff(date, 'second'),
    },
    have: {
      year: deathDate.diff(thisDay, 'year'),
      month: deathDate.diff(thisDay, 'month'),
      week: deathDate.diff(thisDay, 'week'),
      day: deathDate.diff(thisDay, 'day'),
      hour: deathDate.diff(thisDay, 'hour'),
      minute: deathDate.diff(thisDay, 'minute'),
      second: deathDate.diff(thisDay, 'second'),
    },
  }
}

export const countLifeBlock = (time: Date, now: Date): LifeBlockStats => {
  const blockArr: { type: string }[] = []
  const date = dayjs(time)
  const thisDay = dayjs(now)
  const pastDate = thisDay.diff(date, 'day')
  const fromDeathDate = date.add(TOTAL_AGE, 'year').diff(thisDay, 'day')
  const fromRetiredDate = date.add(65, 'year').diff(thisDay, 'day')
  const fromChildrenDate = date.add(18 + HAVE_CHILDREN_AGE, 'year').diff(thisDay, 'day')
  const fromParentsDate = date.add(TOTAL_AGE - HAVE_CHILDREN_AGE, 'year').diff(thisDay, 'day')
  const past = Math.max(0, ~~(pastDate / 72))
  const sleep = ~~((8 * fromDeathDate) / ONE_BLOCK_HOUR)
  const work = fromRetiredDate <= 0 ? 0 : ~~((8 * fromRetiredDate) / ONE_BLOCK_HOUR)
  const baby = fromChildrenDate <= 0 ? 0 : ~~((5 * fromChildrenDate) / ONE_BLOCK_HOUR)
  const parents = fromParentsDate <= 0 ? 0 : ~~(((fromParentsDate / 31) * 24) / ONE_BLOCK_HOUR)
  const surplus = Math.max(0, 400 - (sleep + past + work + baby + parents))
  const data = { past, sleep, work, baby, parents, surplus }
  for (const e of Object.keys(data)) {
    for (let i = 0; i < data[e as keyof typeof data]; i++) blockArr.push({ type: e })
  }
  return { blockArr, length: data }
}
