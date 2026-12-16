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

export interface TomatoSettings {
  tomatoDuration: number
  restDuration: number
  autoTomato: boolean
  tomatoes: number
}

export interface MainState {
  emuyu: number
  lifeBirthDate: string
  tomato: TomatoSettings
  jsCode: string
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
    lifeBirthDate: '',
    tomato: {
      tomatoDuration: 25,
      restDuration: 5,
      autoTomato: true,
      tomatoes: 0,
    },
    jsCode: '',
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
