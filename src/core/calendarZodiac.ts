export interface ConstellationInfo {
  name: string
  range: string
  element: string
  ruler: string
}

export interface CalendarInfo {
  isoDate: string
  weekday: string
  constellation: ConstellationInfo
  lunarText: string
  yearGanZhi: string
  dayGanZhi: string
  zodiac: string
  nayin: string
}

export interface DateDiffResult {
  totalDays: number
  absDays: number
  direction: 'forward' | 'backward' | 'same'
  weeks: number
  remDays: number
  years: number
  months: number
  days: number
  workdays: number
  weekendDays: number
  hours: number
  minutes: number
}

const WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸']
const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']
const ZODIACS = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪']

const NAYIN_PAIRS = [
  '海中金',
  '炉中火',
  '大林木',
  '路旁土',
  '剑锋金',
  '山头火',
  '涧下水',
  '城头土',
  '白蜡金',
  '杨柳木',
  '泉中水',
  '屋上土',
  '霹雳火',
  '松柏木',
  '长流水',
  '沙中金',
  '山下火',
  '平地木',
  '壁上土',
  '金箔金',
  '覆灯火',
  '天河水',
  '大驿土',
  '钗钏金',
  '桑柘木',
  '大溪水',
  '沙中土',
  '天上火',
  '石榴木',
  '大海水',
]

const CONSTELLATIONS: (ConstellationInfo & { startMonth: number; startDay: number })[] = [
  { startMonth: 1, startDay: 20, name: '水瓶座', range: '1.20 - 2.18', element: '风象', ruler: '天王星' },
  { startMonth: 2, startDay: 19, name: '双鱼座', range: '2.19 - 3.20', element: '水象', ruler: '海王星' },
  { startMonth: 3, startDay: 21, name: '白羊座', range: '3.21 - 4.19', element: '火象', ruler: '火星' },
  { startMonth: 4, startDay: 20, name: '金牛座', range: '4.20 - 5.20', element: '土象', ruler: '金星' },
  { startMonth: 5, startDay: 21, name: '双子座', range: '5.21 - 6.21', element: '风象', ruler: '水星' },
  { startMonth: 6, startDay: 22, name: '巨蟹座', range: '6.22 - 7.22', element: '水象', ruler: '月亮' },
  { startMonth: 7, startDay: 23, name: '狮子座', range: '7.23 - 8.22', element: '火象', ruler: '太阳' },
  { startMonth: 8, startDay: 23, name: '处女座', range: '8.23 - 9.22', element: '土象', ruler: '水星' },
  { startMonth: 9, startDay: 23, name: '天秤座', range: '9.23 - 10.23', element: '风象', ruler: '金星' },
  { startMonth: 10, startDay: 24, name: '天蝎座', range: '10.24 - 11.22', element: '水象', ruler: '冥王星' },
  { startMonth: 11, startDay: 23, name: '射手座', range: '11.23 - 12.21', element: '火象', ruler: '木星' },
  { startMonth: 12, startDay: 22, name: '摩羯座', range: '12.22 - 1.19', element: '土象', ruler: '土星' },
]

export const parseIsoDateParts = (isoDate: string): { year: number; month: number; day: number } | null => {
  const m = isoDate.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!m) return null
  const year = Number(m[1])
  const month = Number(m[2])
  const day = Number(m[3])
  const d = new Date(Date.UTC(year, month - 1, day))
  if (d.getUTCFullYear() !== year || d.getUTCMonth() + 1 !== month || d.getUTCDate() !== day) return null
  return { year, month, day }
}

export const getConstellation = (month: number, day: number): ConstellationInfo => {
  for (let i = CONSTELLATIONS.length - 1; i >= 0; i--) {
    const c = CONSTELLATIONS[i]
    if (month > c.startMonth || (month === c.startMonth && day >= c.startDay)) {
      return { name: c.name, range: c.range, element: c.element, ruler: c.ruler }
    }
  }
  const cap = CONSTELLATIONS[CONSTELLATIONS.length - 1]
  return { name: cap.name, range: cap.range, element: cap.element, ruler: cap.ruler }
}

const sexagenaryIndex = (ganZhi: string): number => {
  if (ganZhi.length < 2) return 0
  const s = STEMS.indexOf(ganZhi[0])
  const b = BRANCHES.indexOf(ganZhi[1])
  if (s === -1 || b === -1) return 0
  for (let i = 0; i < 60; i++) {
    if (i % 10 === s && i % 12 === b) return i
  }
  return 0
}

const getDayGanZhi = (year: number, month: number, day: number): string => {
  // 1900-01-01 is 甲戌 (index 10 in 60-cycle)
  const baseMs = Date.UTC(1900, 0, 1)
  const targetMs = Date.UTC(year, month - 1, day)
  const diffDays = Math.round((targetMs - baseMs) / 86400000)
  const idx = (((diffDays + 10) % 60) + 60) % 60
  return `${STEMS[idx % 10]}${BRANCHES[idx % 12]}`
}

const chineseFmt = new Intl.DateTimeFormat('zh-CN-u-ca-chinese', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
})

export const inspectCalendarDate = (isoDate: string): CalendarInfo | null => {
  const parts = parseIsoDateParts(isoDate)
  if (!parts) return null
  const noon = new Date(parts.year, parts.month - 1, parts.day, 12, 0, 0)
  const lunarRaw = chineseFmt.format(noon)
  const gzMatch = lunarRaw.match(/([甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥])年(.*)$/)
  const yearGanZhi = gzMatch
    ? gzMatch[1]
    : `${STEMS[(((parts.year - 4) % 10) + 10) % 10]}${BRANCHES[(((parts.year - 4) % 12) + 12) % 12]}`
  const lunarText = gzMatch ? `${yearGanZhi}年${gzMatch[2]}` : lunarRaw
  const branchIdx = BRANCHES.indexOf(yearGanZhi[1])
  const zodiac = branchIdx >= 0 ? ZODIACS[branchIdx] : ''
  const nayin = NAYIN_PAIRS[Math.floor(sexagenaryIndex(yearGanZhi) / 2)] ?? ''

  return {
    isoDate,
    weekday: WEEKDAYS[noon.getDay()],
    constellation: getConstellation(parts.month, parts.day),
    lunarText,
    yearGanZhi,
    dayGanZhi: getDayGanZhi(parts.year, parts.month, parts.day),
    zodiac,
    nayin,
  }
}

export const diffDates = (startIso: string, endIso: string): DateDiffResult | null => {
  const a = parseIsoDateParts(startIso)
  const b = parseIsoDateParts(endIso)
  if (!a || !b) return null
  const startMs = Date.UTC(a.year, a.month - 1, a.day)
  const endMs = Date.UTC(b.year, b.month - 1, b.day)
  const totalDays = Math.round((endMs - startMs) / 86400000)
  const absDays = Math.abs(totalDays)
  const direction: DateDiffResult['direction'] = totalDays > 0 ? 'forward' : totalDays < 0 ? 'backward' : 'same'

  const [early, late] = totalDays >= 0 ? [a, b] : [b, a]
  let years = late.year - early.year
  let months = late.month - early.month
  let days = late.day - early.day
  if (days < 0) {
    months -= 1
    const prevMonthDays = new Date(Date.UTC(late.year, late.month - 1, 0)).getUTCDate()
    days += prevMonthDays
  }
  if (months < 0) {
    years -= 1
    months += 12
  }

  let workdays = 0
  let weekendDays = 0
  const earlyMs = Date.UTC(early.year, early.month - 1, early.day)
  for (let i = 0; i < absDays; i++) {
    const wd = new Date(earlyMs + i * 86400000).getUTCDay()
    if (wd === 0 || wd === 6) weekendDays += 1
    else workdays += 1
  }

  return {
    totalDays,
    absDays,
    direction,
    weeks: Math.floor(absDays / 7),
    remDays: absDays % 7,
    years,
    months,
    days,
    workdays,
    weekendDays,
    hours: absDays * 24,
    minutes: absDays * 1440,
  }
}
