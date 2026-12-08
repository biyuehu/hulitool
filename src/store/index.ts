import { defineStore } from 'pinia'

export type ThemeLayout = 'auto' | 'light' | 'dark'

export interface ThemeSettings {
  layout: ThemeLayout
  primary: string
  accent: string
}

export interface UserSettings {
  skey: string
  background: string
  theme: ThemeSettings
}

export interface MainState {
  emuyu: number
  settings: UserSettings
}

const createDefaultSettings = (): UserSettings => ({
  skey: '',
  background: '',
  theme: {
    layout: 'auto',
    primary: 'cyan',
    accent: 'blue',
  },
})

export const useMainStore = defineStore('main', {
  state: (): MainState => ({
    emuyu: 0,
    settings: createDefaultSettings(),
  }),
  persist: {
    storage: localStorage,
  },
  getters: {},
  actions: {
    setDefaultTheme() {
      this.settings = createDefaultSettings()
    },
  },
})
