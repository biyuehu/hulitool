export interface UnitDef {
  id: string
  label: string
  symbol: string
  toBase: (v: number) => number
  fromBase: (v: number) => number
}

export interface UnitCategory {
  id: string
  label: string
  units: UnitDef[]
}

export interface UnitConversionRow {
  id: string
  label: string
  symbol: string
  value: number
  formatted: string
}

export type BmiStandard = 'cn' | 'who'

export interface BmiResult {
  bmi: number
  category: string
  tone: 'info' | 'ok' | 'warn' | 'err'
  healthyMinKg: number
  healthyMaxKg: number
  deltaKg: number
}

const linear = (id: string, label: string, symbol: string, factor: number): UnitDef => ({
  id,
  label,
  symbol,
  toBase: (v) => v * factor,
  fromBase: (v) => v / factor,
})

export const UNIT_CATEGORIES: UnitCategory[] = [
  {
    id: 'length',
    label: '长度',
    units: [
      linear('fm', '飞米', 'fm', 1e-15),
      linear('pm', '皮米', 'pm', 1e-12),
      linear('a0', '玻尔半径', 'a₀', 5.29177210903e-11),
      linear('ang', '埃', 'Å', 1e-10),
      linear('nm', '纳米', 'nm', 1e-9),
      linear('um', '微米', 'µm', 1e-6),
      linear('mm', '毫米', 'mm', 0.001),
      linear('cm', '厘米', 'cm', 0.01),
      linear('m', '米', 'm', 1),
      linear('km', '千米', 'km', 1000),
      linear('in', '英寸', 'in', 0.0254),
      linear('ft', '英尺', 'ft', 0.3048),
      linear('yd', '码', 'yd', 0.9144),
      linear('mi', '英里', 'mi', 1609.344),
      linear('nmi', '海里', 'nmi', 1852),
      linear('au', '天文单位', 'AU', 149597870700),
      linear('ly', '光年', 'ly', 9.4607304725808e15),
      linear('pc', '秒差距', 'pc', 3.085677581491367e16),
    ],
  },
  {
    id: 'mass',
    label: '质量',
    units: [
      linear('da', '道尔顿 / 原子质量单位', 'Da', 1.6605390666e-27),
      linear('kda', '千道尔顿', 'kDa', 1.6605390666e-24),
      linear('mg', '毫克', 'mg', 1e-6),
      linear('g', '克', 'g', 0.001),
      linear('kg', '千克', 'kg', 1),
      linear('t', '吨', 't', 1000),
      linear('jin', '市斤', '斤', 0.5),
      linear('oz', '盎司', 'oz', 0.028349523125),
      linear('lb', '磅', 'lb', 0.45359237),
    ],
  },
  {
    id: 'area',
    label: '面积',
    units: [
      linear('mm2', '平方毫米', 'mm²', 1e-6),
      linear('cm2', '平方厘米', 'cm²', 1e-4),
      linear('m2', '平方米', 'm²', 1),
      linear('ha', '公顷', 'ha', 10000),
      linear('km2', '平方千米', 'km²', 1e6),
      linear('mu', '亩', '亩', 2000 / 3),
      linear('sqft', '平方英尺', 'ft²', 0.09290304),
      linear('acre', '英亩', 'acre', 4046.8564224),
    ],
  },
  {
    id: 'volume',
    label: '体积',
    units: [
      linear('ml', '毫升', 'mL', 0.001),
      linear('l', '升', 'L', 1),
      linear('m3', '立方米', 'm³', 1000),
      linear('floz', '美制液盎司', 'fl oz', 0.0295735295625),
      linear('gal', '美制加仑', 'gal', 3.785411784),
    ],
  },
  {
    id: 'temperature',
    label: '温度',
    units: [
      { id: 'c', label: '摄氏度', symbol: '°C', toBase: (v) => v, fromBase: (v) => v },
      { id: 'f', label: '华氏度', symbol: '°F', toBase: (v) => ((v - 32) * 5) / 9, fromBase: (v) => (v * 9) / 5 + 32 },
      { id: 'k', label: '开尔文', symbol: 'K', toBase: (v) => v - 273.15, fromBase: (v) => v + 273.15 },
    ],
  },
  {
    id: 'speed',
    label: '速度',
    units: [
      linear('mps', '米/秒', 'm/s', 1),
      linear('kmh', '千米/时', 'km/h', 1 / 3.6),
      linear('mph', '英里/时', 'mph', 0.44704),
      linear('kn', '节', 'kn', 1852 / 3600),
    ],
  },
  {
    id: 'time',
    label: '时间',
    units: [
      linear('ps', '皮秒', 'ps', 1e-12),
      linear('ns', '纳秒', 'ns', 1e-9),
      linear('us', '微秒', 'µs', 1e-6),
      linear('ms', '毫秒', 'ms', 0.001),
      linear('s', '秒', 's', 1),
      linear('min', '分钟', 'min', 60),
      linear('h', '小时', 'h', 3600),
      linear('d', '天', 'd', 86400),
      linear('wk', '周', 'wk', 604800),
      linear('mo', '月 (30天)', 'mo', 2592000),
      linear('yr', '年 (365.25天)', 'yr', 31557600),
      linear('dec', '年代 (10年)', 'dec', 315576000),
      linear('cen', '世纪 (100年)', 'c', 3155760000),
    ],
  },
  {
    id: 'storage',
    label: '数据存储',
    units: [
      linear('b', '字节', 'B', 1),
      linear('kb', '千字节', 'KB', 1e3),
      linear('mb', '兆字节', 'MB', 1e6),
      linear('gb', '吉字节', 'GB', 1e9),
      linear('tb', '太字节', 'TB', 1e12),
      linear('kib', 'Kibibyte', 'KiB', 1024),
      linear('mib', 'Mebibyte', 'MiB', 1024 ** 2),
      linear('gib', 'Gibibyte', 'GiB', 1024 ** 3),
      linear('tib', 'Tebibyte', 'TiB', 1024 ** 4),
    ],
  },
  {
    id: 'pressure',
    label: '压强',
    units: [
      linear('pa', '帕斯卡', 'Pa', 1),
      linear('kpa', '千帕', 'kPa', 1000),
      linear('mpa', '兆帕', 'MPa', 1e6),
      linear('bar', '巴', 'bar', 1e5),
      linear('atm', '标准大气压', 'atm', 101325),
      linear('psi', '磅/平方英寸', 'psi', 6894.757293168),
    ],
  },
  {
    id: 'energy',
    label: '能量',
    units: [
      linear('ev', '电子伏特', 'eV', 1.602176634e-19),
      linear('kev', '千电子伏特', 'keV', 1.602176634e-16),
      linear('mev', '兆电子伏特', 'MeV', 1.602176634e-13),
      linear('eh', '哈特里', 'Eₕ', 4.3597447222071e-18),
      linear('j', '焦耳', 'J', 1),
      linear('kj', '千焦', 'kJ', 1000),
      linear('cal', '卡路里', 'cal', 4.184),
      linear('kcal', '千卡 / 大卡', 'kcal', 4184),
      linear('wh', '瓦时', 'Wh', 3600),
      linear('kwh', '千瓦时 / 度', 'kWh', 3.6e6),
    ],
  },
  {
    id: 'density',
    label: '密度',
    units: [
      linear('kgm3', '千克/立方米', 'kg/m³', 1),
      linear('gcm3', '克/立方厘米', 'g/cm³', 1000),
      linear('kgl', '千克/升', 'kg/L', 1000),
      linear('gl', '克/升', 'g/L', 1),
      linear('lbft3', '磅/立方英尺', 'lb/ft³', 16.018463373960142),
      linear('lbin3', '磅/立方英寸', 'lb/in³', 27679.904710203122),
    ],
  },
  {
    id: 'force',
    label: '力',
    units: [
      linear('mn', '毫牛', 'mN', 0.001),
      linear('n', '牛顿', 'N', 1),
      linear('kn', '千牛', 'kN', 1000),
      linear('dyn', '达因', 'dyn', 1e-5),
      linear('kgf', '千克力', 'kgf', 9.80665),
      linear('lbf', '磅力', 'lbf', 4.4482216152605),
    ],
  },
  {
    id: 'current',
    label: '电流',
    units: [
      linear('ua', '微安', 'µA', 1e-6),
      linear('ma', '毫安', 'mA', 0.001),
      linear('a', '安培', 'A', 1),
      linear('ka', '千安', 'kA', 1000),
    ],
  },
  {
    id: 'voltage',
    label: '电压',
    units: [
      linear('uv', '微伏', 'µV', 1e-6),
      linear('mv', '毫伏', 'mV', 0.001),
      linear('v', '伏特', 'V', 1),
      linear('kv', '千伏', 'kV', 1000),
    ],
  },
  {
    id: 'resistance',
    label: '电阻',
    units: [
      linear('mohm', '毫欧', 'mΩ', 0.001),
      linear('ohm', '欧姆', 'Ω', 1),
      linear('kohm', '千欧', 'kΩ', 1000),
      linear('megohm', '兆欧', 'MΩ', 1e6),
    ],
  },
  {
    id: 'power',
    label: '功率',
    units: [
      linear('mw', '毫瓦', 'mW', 0.001),
      linear('w', '瓦特', 'W', 1),
      linear('kw', '千瓦', 'kW', 1000),
      linear('megaw', '兆瓦', 'MW', 1e6),
      linear('hp', '公制马力', 'PS', 735.49875),
      linear('bhp', '英制马力', 'hp', 745.6998715822702),
    ],
  },
  {
    id: 'capacitance',
    label: '电容',
    units: [
      linear('pf', '皮法', 'pF', 1e-12),
      linear('nf', '纳法', 'nF', 1e-9),
      linear('uf', '微法', 'µF', 1e-6),
      linear('mf', '毫法', 'mF', 0.001),
      linear('f', '法拉', 'F', 1),
    ],
  },
  {
    id: 'charge',
    label: '电荷量',
    units: [
      linear('uc', '微库仑', 'µC', 1e-6),
      linear('mc', '毫库仑', 'mC', 0.001),
      linear('c', '库仑', 'C', 1),
      linear('mah', '毫安时', 'mAh', 3.6),
      linear('ah', '安时', 'Ah', 3600),
    ],
  },
  {
    id: 'amount',
    label: '物质的量',
    units: [
      linear('count', '粒子数 (个)', '个', 1 / 6.02214076e23),
      linear('pmol', '皮摩尔', 'pmol', 1e-12),
      linear('nmol', '纳摩尔', 'nmol', 1e-9),
      linear('umol', '微摩尔', 'µmol', 1e-6),
      linear('mmol', '毫摩尔', 'mmol', 0.001),
      linear('mol', '摩尔', 'mol', 1),
      linear('kmol', '千摩尔', 'kmol', 1000),
    ],
  },
]

export const formatUnitNumber = (value: number): string => {
  if (!Number.isFinite(value)) return '—'
  if (value === 0) return '0'
  const abs = Math.abs(value)
  if (abs >= 1e9 || abs < 1e-6) return value.toPrecision(6)
  return Number(value.toPrecision(8)).toString()
}

export const convertUnitCategory = (categoryId: string, fromUnitId: string, value: number): UnitConversionRow[] => {
  const cat = UNIT_CATEGORIES.find((c) => c.id === categoryId)
  if (!cat || !Number.isFinite(value)) return []
  const source = cat.units.find((u) => u.id === fromUnitId) ?? cat.units[0]
  const baseValue = source.toBase(value)
  return cat.units.map((u) => {
    const converted = u.fromBase(baseValue)
    return {
      id: u.id,
      label: u.label,
      symbol: u.symbol,
      value: converted,
      formatted: formatUnitNumber(converted),
    }
  })
}

export const computeBmi = (heightCm: number, weightKg: number, standard: BmiStandard): BmiResult | null => {
  if (!Number.isFinite(heightCm) || !Number.isFinite(weightKg) || heightCm <= 0 || weightKg <= 0) return null
  const hM = heightCm / 100
  const bmi = Math.round((weightKg / (hM * hM)) * 10) / 10
  const upperNormal = standard === 'cn' ? 23.9 : 24.9
  const overweightLimit = standard === 'cn' ? 27.9 : 29.9
  const healthyMinKg = Math.round(18.5 * hM * hM * 10) / 10
  const healthyMaxKg = Math.round(upperNormal * hM * hM * 10) / 10

  let category = '正常'
  let tone: BmiResult['tone'] = 'ok'
  if (bmi < 18.5) {
    category = '偏瘦'
    tone = 'info'
  } else if (bmi > overweightLimit) {
    category = '肥胖'
    tone = 'err'
  } else if (bmi > upperNormal) {
    category = '超重'
    tone = 'warn'
  }

  let deltaKg = 0
  if (weightKg < healthyMinKg) deltaKg = Math.round((healthyMinKg - weightKg) * 10) / 10
  else if (weightKg > healthyMaxKg) deltaKg = Math.round((healthyMaxKg - weightKg) * 10) / 10

  return { bmi, category, tone, healthyMinKg, healthyMaxKg, deltaKg }
}
