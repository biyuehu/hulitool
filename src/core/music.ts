export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const
export type NoteName = (typeof NOTE_NAMES)[number]

const INTERVAL_NAMES = [
  '纯一度',
  '小二度',
  '大二度',
  '小三度',
  '大三度',
  '纯四度',
  '增四度 / 减五度',
  '纯五度',
  '小六度',
  '大六度',
  '小七度',
  '大七度',
]

export const SCALE_FORMULAS = {
  大调: [0, 2, 4, 5, 7, 9, 11],
  自然小调: [0, 2, 3, 5, 7, 8, 10],
  和声小调: [0, 2, 3, 5, 7, 8, 11],
  五声音阶: [0, 2, 4, 7, 9],
  布鲁斯: [0, 3, 5, 6, 7, 10],
  Dorian: [0, 2, 3, 5, 7, 9, 10],
  Mixolydian: [0, 2, 4, 5, 7, 9, 10],
} as const

export type ScaleType = keyof typeof SCALE_FORMULAS

export const CHORD_FORMULAS = {
  大三和弦: [0, 4, 7],
  小三和弦: [0, 3, 7],
  减三和弦: [0, 3, 6],
  增三和弦: [0, 4, 8],
  属七和弦: [0, 4, 7, 10],
  大七和弦: [0, 4, 7, 11],
  小七和弦: [0, 3, 7, 10],
  挂四和弦: [0, 5, 7],
} as const

export type ChordType = keyof typeof CHORD_FORMULAS

export const CIRCLE_OF_FIFTHS: { major: NoteName; minor: string }[] = [
  { major: 'C', minor: 'Am' },
  { major: 'G', minor: 'Em' },
  { major: 'D', minor: 'Bm' },
  { major: 'A', minor: 'F#m' },
  { major: 'E', minor: 'C#m' },
  { major: 'B', minor: 'G#m' },
  { major: 'F#', minor: 'D#m' },
  { major: 'C#', minor: 'A#m' },
  { major: 'G#', minor: 'Fm' },
  { major: 'D#', minor: 'Cm' },
  { major: 'A#', minor: 'Gm' },
  { major: 'F', minor: 'Dm' },
]

export const noteIndex = (note: NoteName): number => NOTE_NAMES.indexOf(note)

export const getIntervalInfo = (root: NoteName, target: NoteName): { semitones: number; name: string } => {
  const semitones = (noteIndex(target) - noteIndex(root) + 12) % 12
  return { semitones, name: INTERVAL_NAMES[semitones] }
}

export const getScaleNotes = (root: NoteName, type: ScaleType): NoteName[] => {
  const idx = noteIndex(root)
  return SCALE_FORMULAS[type].map((step) => NOTE_NAMES[(idx + step) % 12])
}

export const getChordNotes = (root: NoteName, type: ChordType): NoteName[] => {
  const idx = noteIndex(root)
  return CHORD_FORMULAS[type].map((step) => NOTE_NAMES[(idx + step) % 12])
}

export const noteToFrequency = (note: NoteName, octave: number): number => {
  const midi = (octave + 1) * 12 + noteIndex(note)
  return Math.round(440 * 2 ** ((midi - 69) / 12) * 100) / 100
}
