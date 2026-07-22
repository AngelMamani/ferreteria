import { create } from 'zustand'
import type { StoreSettingsDto } from '@application/dto/SettingsDto.ts'
import { DEFAULT_STORE_SETTINGS } from '@shared/constants/settings.constants.ts'
import { setCurrencySymbol } from '@shared/utils/format.ts'

interface SettingsState {
  settings: StoreSettingsDto
  isLoaded: boolean
  setSettings: (settings: StoreSettingsDto) => void
  resetSettings: () => void
}

const defaultSettings: StoreSettingsDto = { ...DEFAULT_STORE_SETTINGS }

export const useSettingsStore = create<SettingsState>((set) => ({
  settings: defaultSettings,
  isLoaded: false,

  setSettings: (settings) => {
    setCurrencySymbol(settings.simboloMoneda)
    set({ settings, isLoaded: true })
  },

  resetSettings: () => {
    setCurrencySymbol(defaultSettings.simboloMoneda)
    set({ settings: defaultSettings, isLoaded: false })
  },
}))
