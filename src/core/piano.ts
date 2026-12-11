import { NOTE_NAMES, type NoteName, noteToFrequency } from '@/core/music'

export type PianoTimbre = 'piano' | 'rhodes' | 'organ'

export interface PianoKeySpec {
  midi: number
  note: NoteName
  octave: number
  label: string
  isBlack: boolean
  whiteIndex: number
  keyboardKey?: string
}

export interface KeyboardMappingEntry {
  code: string
  keyLabel: string
  semitoneOffset: number
}

export const MIN_PIANO_OCTAVE = 1
export const MAX_PIANO_OCTAVE = 6
export const DEFAULT_BASE_OCTAVE = 3

// Lower row (Z..M / S,D,G,H,J): base octave; Upper row (Q..U / 2,3,5,6,7): base octave + 1
export const KEYBOARD_MAPPINGS: readonly KeyboardMappingEntry[] = [
  { code: 'KeyZ', keyLabel: 'Z', semitoneOffset: 0 },
  { code: 'KeyS', keyLabel: 'S', semitoneOffset: 1 },
  { code: 'KeyX', keyLabel: 'X', semitoneOffset: 2 },
  { code: 'KeyD', keyLabel: 'D', semitoneOffset: 3 },
  { code: 'KeyC', keyLabel: 'C', semitoneOffset: 4 },
  { code: 'KeyV', keyLabel: 'V', semitoneOffset: 5 },
  { code: 'KeyG', keyLabel: 'G', semitoneOffset: 6 },
  { code: 'KeyB', keyLabel: 'B', semitoneOffset: 7 },
  { code: 'KeyH', keyLabel: 'H', semitoneOffset: 8 },
  { code: 'KeyN', keyLabel: 'N', semitoneOffset: 9 },
  { code: 'KeyJ', keyLabel: 'J', semitoneOffset: 10 },
  { code: 'KeyM', keyLabel: 'M', semitoneOffset: 11 },
  { code: 'KeyQ', keyLabel: 'Q', semitoneOffset: 12 },
  { code: 'Digit2', keyLabel: '2', semitoneOffset: 13 },
  { code: 'KeyW', keyLabel: 'W', semitoneOffset: 14 },
  { code: 'Digit3', keyLabel: '3', semitoneOffset: 15 },
  { code: 'KeyE', keyLabel: 'E', semitoneOffset: 16 },
  { code: 'KeyR', keyLabel: 'R', semitoneOffset: 17 },
  { code: 'Digit5', keyLabel: '5', semitoneOffset: 18 },
  { code: 'KeyT', keyLabel: 'T', semitoneOffset: 19 },
  { code: 'Digit6', keyLabel: '6', semitoneOffset: 20 },
  { code: 'KeyY', keyLabel: 'Y', semitoneOffset: 21 },
  { code: 'Digit7', keyLabel: '7', semitoneOffset: 22 },
  { code: 'KeyU', keyLabel: 'U', semitoneOffset: 23 },
]

const KEYBOARD_BY_OFFSET: ReadonlyMap<number, string> = new Map(
  KEYBOARD_MAPPINGS.map((m) => [m.semitoneOffset, m.keyLabel]),
)

const KEYBOARD_BY_CODE: ReadonlyMap<string, number> = new Map(KEYBOARD_MAPPINGS.map((m) => [m.code, m.semitoneOffset]))

export const isBlackNote = (note: NoteName): boolean => note.includes('#')

export const midiToNoteOctave = (midi: number): { note: NoteName; octave: number; label: string } => {
  const clamped = Math.max(0, Math.min(127, Math.round(midi)))
  const note = NOTE_NAMES[clamped % 12]
  const octave = Math.floor(clamped / 12) - 1
  return { note, octave, label: `${note}${octave}` }
}

export const noteOctaveToMidi = (note: NoteName, octave: number): number => (octave + 1) * 12 + NOTE_NAMES.indexOf(note)

export const midiToFrequency = (midi: number): number => {
  const { note, octave } = midiToNoteOctave(midi)
  return noteToFrequency(note, octave)
}

export const buildPianoKeys = (baseOctave: number, octavesCount = 2): PianoKeySpec[] => {
  const safeBase = Math.max(MIN_PIANO_OCTAVE, Math.min(MAX_PIANO_OCTAVE, Math.round(baseOctave)))
  const safeOctaves = Math.max(1, Math.min(3, Math.round(octavesCount)))
  const startMidi = noteOctaveToMidi('C', safeBase)
  const totalSemitones = safeOctaves * 12 + 1
  const keys: PianoKeySpec[] = []
  let whiteIndex = 0
  for (let offset = 0; offset < totalSemitones; offset++) {
    const midi = startMidi + offset
    const { note, octave, label } = midiToNoteOctave(midi)
    const black = isBlackNote(note)
    keys.push({
      midi,
      note,
      octave,
      label,
      isBlack: black,
      whiteIndex: black ? whiteIndex - 1 : whiteIndex,
      keyboardKey: KEYBOARD_BY_OFFSET.get(offset),
    })
    if (!black) whiteIndex++
  }
  return keys
}

export const resolveMidiFromKeyboardCode = (code: string, baseOctave: number): number | undefined => {
  const offset = KEYBOARD_BY_CODE.get(code)
  if (offset === void 0) return void 0
  const safeBase = Math.max(MIN_PIANO_OCTAVE, Math.min(MAX_PIANO_OCTAVE, Math.round(baseOctave)))
  return noteOctaveToMidi('C', safeBase) + offset
}

export const formatMidiSequence = (midis: readonly number[]): string =>
  midis.map((m) => midiToNoteOctave(m).label).join(' ')
