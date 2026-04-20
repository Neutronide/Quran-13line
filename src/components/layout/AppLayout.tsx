import { useEffect } from 'react'
import { BottomNav } from '../navigation/BottomNav'
import { Sidebar } from '../navigation/Sidebar'
import { ReadView } from './ReadView'
import { BookmarksView } from '../bookmarks/BookmarksView'
import { HifzView } from '../hifz/HifzView'
import { SettingsView } from '../settings/SettingsView'
import { SearchModal } from '../search/SearchModal'
import { AyahOfDay } from '../spiritual/AyahOfDay'
import { RamadanBanner } from '../common/RamadanBanner'
import { useSettingsStore } from '../../stores/settingsStore'
import { useQuranStore } from '../../stores/quranStore'
import { useBookmarkStore } from '../../stores/bookmarkStore'
import { isRamadan } from '../../api/prayer'
import { useState } from 'react'

export function AppLayout() {
  const { activeTab } = useSettingsStore()
  const { setPage } = useQuranStore()
  const { load: loadBookmarks } = useBookmarkStore()
  const { settings, loadSettings } = useSettingsStore()
  const [showAyahOfDay, setShowAyahOfDay] = useState(false)

  useEffect(() => {
    loadSettings().then(() => {
      // Restore last page
      const lastPage = parseInt(localStorage.getItem('lastPage') || '1') || 1
      setPage(lastPage)
    })
    loadBookmarks()

    // Show Ayah of Day on first load each day
    const lastShown = localStorage.getItem('ayah_of_day_shown')
    const today = new Date().toDateString()
    if (lastShown !== today) {
      setTimeout(() => {
        setShowAyahOfDay(true)
        localStorage.setItem('ayah_of_day_shown', today)
      }, 1000)
    }
  }, [])

  // Save page on change
  useEffect(() => {
    localStorage.setItem('lastPage', String(settings.lastPage))
  }, [settings.lastPage])

  const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 768

  return (
    <div className="flex h-full bg-primary">
      {/* Desktop sidebar */}
      <div className="hidden md:flex flex-shrink-0">
        <Sidebar />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {isRamadan() && <RamadanBanner />}

        <div className="flex-1 overflow-hidden flex flex-col">
          {activeTab === 'read' && <ReadView />}
          {activeTab === 'search' && (
            <SearchModal onClose={() => useSettingsStore.getState().setActiveTab('read')} />
          )}
          {activeTab === 'bookmarks' && <BookmarksView />}
          {activeTab === 'hifz' && <HifzView />}
          {activeTab === 'settings' && <SettingsView />}
        </div>

        {/* Mobile bottom nav */}
        <div className="md:hidden">
          <BottomNav />
        </div>
      </div>

      {/* Ayah of Day modal */}
      {showAyahOfDay && <AyahOfDay onDismiss={() => setShowAyahOfDay(false)} />}
    </div>
  )
}
