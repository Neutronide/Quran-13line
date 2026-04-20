import { useQuranPage } from '../../hooks/useQuranPage'
import { useQuranStore } from '../../stores/quranStore'
import { useSettingsStore } from '../../stores/settingsStore'
import { TRANSLATIONS } from '../../types/quran'

export function TranslationPanel() {
  const { currentPage, showTranslationPanel, setShowTranslation } = useQuranStore()
  const { settings } = useSettingsStore()
  const { data } = useQuranPage(currentPage)

  const translation = TRANSLATIONS.find((t) => t.id === settings.selectedTranslation)

  if (!showTranslationPanel) return null

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 bg-primary border-t border-theme shadow-2xl max-h-64 flex flex-col safe-bottom">
      <div className="flex items-center justify-between px-4 py-2 border-b border-theme flex-shrink-0">
        <h3 className="text-main font-semibold text-sm">Translation</h3>
        <div className="flex items-center gap-2">
          {translation && (
            <span className="text-sub text-xs">{translation.name}</span>
          )}
          <button onClick={() => setShowTranslation(false)} className="text-sub hover:text-main p-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
      <div className="overflow-y-auto flex-1 px-4 py-3 space-y-3">
        {data?.verses.map((ayah) => (
          <div key={ayah.verseKey} className="text-sm">
            <div className="flex items-start gap-2">
              <span className="flex-shrink-0 w-7 h-7 rounded-full bg-accent/20 flex items-center justify-center text-gold text-xs font-bold">
                {ayah.verseNumber}
              </span>
              <div>
                <p className="text-main leading-relaxed">{ayah.translation || '...'}</p>
                <p className="text-sub text-xs mt-0.5 font-quran text-right">{ayah.textUthmani}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
