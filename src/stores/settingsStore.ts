import { create } from 'zustand'
import { DEFAULT_SETTINGS, type UserSettings, type NavTab, type Theme } from '../types/quran'
import { getAllSettings, setSetting } from '../db'

interface SettingsStore {
  settings: UserSettings
  activeTab: NavTab
  loaded: boolean
  loadSettings: () => Promise<void>
  updateSetting: <K extends keyof UserSettings>(key: K, value: UserSettings[K]) => Promise<void>
  setActiveTab: (tab: NavTab) => void
}

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  settings: DEFAULT_SETTINGS,
  activeTab: 'read',
  loaded: false,

  loadSettings: async () => {
    const stored = await getAllSettings()
    set({ settings: { ...DEFAULT_SETTINGS, ...stored }, loaded: true })
    applyTheme((stored.theme as Theme) || DEFAULT_SETTINGS.theme)
  },

  updateSetting: async (key, value) => {
    set((s) => ({ settings: { ...s.settings, [key]: value } }))
    await setSetting(key, value)
    if (key === 'theme') applyTheme(value as Theme)
  },

  setActiveTab: (tab) => set({ activeTab: tab }),
}))

function applyTheme(theme: Theme) {
  const root = document.documentElement
  root.setAttribute('data-theme', theme)
  if (theme === 'night') {
    root.classList.add('dark')
  } else {
    root.classList.remove('dark')
  }
}
