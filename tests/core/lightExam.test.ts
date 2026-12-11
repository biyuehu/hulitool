import { describe, expect, test } from 'bun:test'
import {
  EXAM_VOICE_SCRIPTS,
  formatFailBroadcast,
  INITIAL_SIM_STATE,
  isAllLightsOff,
  LIGHT_BROADCAST_CUES,
  type LightSimulatorState,
  pickRandomCueIndex,
} from '@/core/lightExam'

describe('lightExam', () => {
  test('evaluates night low beam and fog driving cues accurately', () => {
    const lowCue = LIGHT_BROADCAST_CUES.find((c) => c.id === 'start_night_low')
    const fogCue = LIGHT_BROADCAST_CUES.find((c) => c.id === 'fog_driving')
    expect(lowCue).toBeDefined()
    expect(fogCue).toBeDefined()
    if (!lowCue || !fogCue) return

    const lowState: LightSimulatorState = {
      ...INITIAL_SIM_STATE,
      running: true,
      mainLight: 'low',
    }
    expect(lowCue.check(lowState, INITIAL_SIM_STATE).ok).toBe(true)

    const fogState: LightSimulatorState = {
      ...INITIAL_SIM_STATE,
      running: true,
      mainLight: 'low',
      fogOn: true,
      hazardOn: true,
    }
    expect(fogCue.check(fogState, INITIAL_SIM_STATE).ok).toBe(true)
    expect(fogCue.check(lowState, INITIAL_SIM_STATE).ok).toBe(false)
  })

  test('requires at least two high-beam flashes and final low beam for crosswalk cue', () => {
    const flashCue = LIGHT_BROADCAST_CUES.find((c) => c.id === 'flash_crosswalk')
    expect(flashCue).toBeDefined()
    if (!flashCue) return

    const onceState: LightSimulatorState = {
      ...INITIAL_SIM_STATE,
      running: true,
      mainLight: 'low',
      highBeamFlashCount: 1,
    }
    expect(flashCue.check(onceState, INITIAL_SIM_STATE).ok).toBe(false)

    const twiceState: LightSimulatorState = {
      ...onceState,
      highBeamFlashCount: 2,
    }
    expect(flashCue.check(twiceState, INITIAL_SIM_STATE).ok).toBe(true)
  })

  test('formats failure speech with prefix and checks full light shutdown', () => {
    expect(formatFailBroadcast('会车须切换为近光灯。')).toBe('考试不合格，会车须切换为近光灯。')
    expect(formatFailBroadcast('')).toBe(EXAM_VOICE_SCRIPTS.failDefault)
    expect(isAllLightsOff(INITIAL_SIM_STATE)).toBe(true)
    expect(isAllLightsOff({ ...INITIAL_SIM_STATE, hazardOn: true })).toBe(false)
  })

  test('picks a distinct random cue index when total > 1', () => {
    const next = pickRandomCueIndex(0, LIGHT_BROADCAST_CUES.length)
    expect(next).toBeGreaterThanOrEqual(0)
    expect(next).toBeLessThan(LIGHT_BROADCAST_CUES.length)
    expect(next).not.toBe(0)
    expect(pickRandomCueIndex(0, 1)).toBe(0)
  })
})
