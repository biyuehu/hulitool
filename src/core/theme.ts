export type ThemePaletteId = 'romi' | 'sena'

export interface ThemePalette {
  readonly id: ThemePaletteId
  readonly name: string
  readonly brand: string
  readonly accent: string
  readonly background: string
}

export const DEFAULT_THEME_PALETTE: ThemePaletteId = 'romi'

export const THEME_PALETTES: readonly ThemePalette[] = [
  {
    id: 'romi',
    name: '有村ロミ - Arimura Romi',
    brand: '#d87cb6',
    accent: '#9573a2',
    background: '/images/romi-background.png',
  },
  {
    id: 'sena',
    name: '姬野星奏 - Himeno Sena',
    brand: '#E3AD88',
    accent: '#e8ac96',
    background: '/images/sena-background.png',
  },
]

export function resolveThemePalette(id?: string): ThemePalette {
  return THEME_PALETTES.find((palette) => palette.id === id) ?? THEME_PALETTES[0]
}

export function resolveBackgroundUrl(customBackground: string, paletteId?: string): string {
  const trimmed = customBackground.trim()
  return trimmed.length > 0 ? trimmed : resolveThemePalette(paletteId).background
}
