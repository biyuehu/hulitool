import { describe, expect, test } from 'bun:test'
import { kanaToRomaji, romajiToHiragana, toHiragana, toKatakana } from '@/core/kana'

describe('kana', () => {
  test('toHiragana and toKatakana convert between scripts', () => {
    expect(toKatakana('あいうえお')).toBe('アイウエオ')
    expect(toHiragana('アイウエオ')).toBe('あいうえお')
  })

  test('kanaToRomaji uses Hepburn romanization including sokuon and youon', () => {
    expect(kanaToRomaji('しちつしゃっきょ')).toBe('shichitsushakkyo')
  })

  test('romajiToHiragana converts Hepburn and sokuon correctly', () => {
    expect(romajiToHiragana('shichitsukippu')).toBe('しちつきっぷ')
    expect(romajiToHiragana('konnichiwa')).toBe('こんにちわ')
  })
})
