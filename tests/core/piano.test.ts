import { describe, expect, test } from 'bun:test'
import {
  buildPianoKeys,
  formatMidiSequence,
  isBlackNote,
  MAX_PIANO_OCTAVE,
  MIN_PIANO_OCTAVE,
  midiToFrequency,
  midiToNoteOctave,
  noteOctaveToMidi,
  resolveMidiFromKeyboardCode,
} from '@/core/piano'

describe('piano', () => {
  test('converts between MIDI note numbers, note/octave labels, and frequencies', () => {
    const a4Midi = noteOctaveToMidi('A', 4)
    expect(a4Midi).toBe(69)
    expect(midiToFrequency(a4Midi)).toBe(440)
    expect(midiToNoteOctave(60)).toEqual({ note: 'C', octave: 4, label: 'C4' })
    expect(isBlackNote('C#')).toBe(true)
    expect(isBlackNote('C')).toBe(false)
  })

  test('builds multi-octave keyboard layout and clamps octave bounds', () => {
    const keys = buildPianoKeys(3, 2)
    // Two octaves from C3 to C5 has 25 semitones: 15 white keys + 10 black keys
    expect(keys).toHaveLength(25)
    expect(keys[0].label).toBe('C3')
    expect(keys[keys.length - 1].label).toBe('C5')
    expect(keys.filter((k) => !k.isBlack)).toHaveLength(15)
    expect(keys.filter((k) => k.isBlack)).toHaveLength(10)

    const clampedLow = buildPianoKeys(MIN_PIANO_OCTAVE - 5, 1)
    expect(clampedLow[0].label).toBe(`C${MIN_PIANO_OCTAVE}`)

    const clampedHigh = buildPianoKeys(MAX_PIANO_OCTAVE + 5, 1)
    expect(clampedHigh[clampedHigh.length - 1].label).toBe(`C${MAX_PIANO_OCTAVE + 1}`)
  })

  test('maps computer keyboard codes relative to base octave and formats sequences', () => {
    expect(resolveMidiFromKeyboardCode('KeyZ', 3)).toBe(noteOctaveToMidi('C', 3))
    expect(resolveMidiFromKeyboardCode('KeyQ', 3)).toBe(noteOctaveToMidi('C', 4))
    expect(resolveMidiFromKeyboardCode('KeyA', 3)).toBe(void 0)
    expect(formatMidiSequence([60, 64, 67])).toBe('C4 E4 G4')
  })
})
