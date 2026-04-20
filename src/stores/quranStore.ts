import { create } from 'zustand'

interface QuranStore {
  currentPage: number
  selectedAyahKey: string | null
  isDualPage: boolean
  showTranslationPanel: boolean
  showTafsirDrawer: boolean
  showSearchModal: boolean
  showSurahIndex: boolean
  showJuzSelector: boolean
  showPageSlider: boolean
  showAyahMenu: boolean
  ayahMenuPosition: { x: number; y: number } | null
  isFullscreen: boolean
  showIstiAdha: boolean

  setPage: (page: number) => void
  selectAyah: (key: string | null, pos?: { x: number; y: number }) => void
  toggleDualPage: (dual: boolean) => void
  setShowTranslation: (show: boolean) => void
  setShowTafsir: (show: boolean) => void
  setShowSearch: (show: boolean) => void
  setShowSurahIndex: (show: boolean) => void
  setShowJuzSelector: (show: boolean) => void
  setShowPageSlider: (show: boolean) => void
  setShowAyahMenu: (show: boolean) => void
  setFullscreen: (full: boolean) => void
  dismissIstiAdha: () => void
}

export const useQuranStore = create<QuranStore>((set) => ({
  currentPage: 1,
  selectedAyahKey: null,
  isDualPage: false,
  showTranslationPanel: false,
  showTafsirDrawer: false,
  showSearchModal: false,
  showSurahIndex: false,
  showJuzSelector: false,
  showPageSlider: false,
  showAyahMenu: false,
  ayahMenuPosition: null,
  isFullscreen: false,
  showIstiAdha: false,

  setPage: (page) => set({ currentPage: Math.max(1, Math.min(604, page)) }),
  selectAyah: (key, pos) => set({ selectedAyahKey: key, ayahMenuPosition: pos || null }),
  toggleDualPage: (dual) => set({ isDualPage: dual }),
  setShowTranslation: (show) => set({ showTranslationPanel: show }),
  setShowTafsir: (show) => set({ showTafsirDrawer: show }),
  setShowSearch: (show) => set({ showSearchModal: show }),
  setShowSurahIndex: (show) => set({ showSurahIndex: show }),
  setShowJuzSelector: (show) => set({ showJuzSelector: show }),
  setShowPageSlider: (show) => set({ showPageSlider: show }),
  setShowAyahMenu: (show) => set({ showAyahMenu: show }),
  setFullscreen: (full) => set({ isFullscreen: full }),
  dismissIstiAdha: () => set({ showIstiAdha: false }),
}))
