import { useRef } from 'react'
import { useQuranPage } from '../../hooks/useQuranPage'
import { useSettingsStore } from '../../stores/settingsStore'
import { useQuranStore } from '../../stores/quranStore'
import { AyahText } from './AyahText'
import clsx from 'clsx'

interface MushafPageProps {
  pageNumber: number
  className?: string
  hifzMode?: boolean
  revealedAyahs?: Set<string>
}

export function MushafPage({ pageNumber, className, hifzMode, revealedAyahs }: MushafPageProps) {
  const { data, isLoading, isError } = useQuranPage(pageNumber)
  const { settings } = useSettingsStore()
  const { showTranslationPanel } = useQuranStore()
  const containerRef = useRef<HTMLDivElement>(null)

  if (isLoading) {
    return (
      <div className={clsx('mushaf-page flex items-center justify-center', className)}>
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 rounded-full border-2 border-gold border-t-transparent animate-spin" />
          <span className="text-sub text-sm">جاري التحميل...</span>
        </div>
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div className={clsx('mushaf-page flex items-center justify-center', className)}>
        <div className="text-center p-6">
          <div className="text-4xl mb-3">⚠️</div>
          <p className="text-sub text-sm">Failed to load page {pageNumber}</p>
          <p className="text-sub text-xs mt-1">Check your connection</p>
        </div>
      </div>
    )
  }

  const { verses, surahInfo } = data
  const firstAyah = verses[0]
  const isFirstPage = pageNumber === 1
  const isBismillahPage = verses.some((v) => v.verseNumber === 1 && v.surahNumber !== 1 && v.surahNumber !== 9)

  // Group verses — detect surah starts for headers
  const surahStarts = new Set(verses.filter((v) => v.verseNumber === 1).map((v) => v.surahNumber))

  return (
    <div
      ref={containerRef}
      className={clsx('mushaf-page flex flex-col', className, settings.dyslexiaSpacing && 'dyslexia-spacing')}
      dir="rtl"
    >
      {/* Page header */}
      <div className="flex items-center justify-between px-4 py-1.5 border-b border-theme">
        <span className="text-gold text-xs font-medium">
          {surahInfo?.[0]?.arabicName || ''}
        </span>
        <span className="text-sub text-xs">
          صفحة {pageNumber}
        </span>
        <span className="text-gold text-xs font-medium">
          {firstAyah?.juzNumber ? `الجزء ${firstAyah.juzNumber}` : ''}
        </span>
      </div>

      {/* Verses */}
      <div className="flex-1 overflow-y-auto px-4 py-2">
        {verses.map((ayah, idx) => {
          const isSurahStart = surahStarts.has(ayah.surahNumber) && ayah.verseNumber === 1
          const isFirstSurahAyah = idx === 0 || ayah.surahNumber !== verses[idx - 1]?.surahNumber

          return (
            <div key={ayah.verseKey}>
              {isSurahStart && (
                <div className="my-3">
                  <SurahHeader surahNumber={ayah.surahNumber} surahName={ayah.surahNameArabic || ''} />
                  {ayah.surahNumber !== 1 && ayah.surahNumber !== 9 && (
                    <BismillahText />
                  )}
                </div>
              )}
              <span className="inline">
                <AyahText
                  ayah={ayah}
                  showTajweed={settings.showTajweed}
                  hifzMode={hifzMode}
                  hifzRevealed={hifzMode ? revealedAyahs?.has(ayah.verseKey) : undefined}
                />
              </span>
              {settings.showTranslation && ayah.translation && (
                <div className="mt-1 mb-2 pr-2 pl-4 border-r-2 border-gold/30 text-sub text-xs leading-relaxed" dir="ltr">
                  <span className="text-gold/60 text-[10px] mr-1">({ayah.verseNumber})</span>
                  {ayah.translation}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Page footer */}
      <div className="flex items-center justify-center px-4 py-1 border-t border-theme">
        <span className="text-gold text-xs tracking-widest">
          {'﴿ '}{pageNumber}{' ﴾'}
        </span>
      </div>
    </div>
  )
}

function SurahHeader({ surahNumber, surahName }: { surahNumber: number; surahName: string }) {
  return (
    <div className="relative flex items-center justify-center my-2">
      <div className="absolute inset-0 flex items-center">
        <div className="w-full border-t border-gold/30" />
      </div>
      <div className="relative bg-page px-4 py-1 rounded-full border border-gold/40 text-center">
        <span className="font-quran text-base text-gold">{surahName}</span>
        <span className="text-sub text-xs mx-2">•</span>
        <span className="text-sub text-xs">Surah {surahNumber}</span>
      </div>
    </div>
  )
}

function BismillahText() {
  return (
    <div className="flex items-center justify-center my-3 px-4" dir="rtl">
      <span
        className="font-quran text-quran-color text-center leading-loose"
        style={{ fontSize: '22px' }}
      >
        بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ
      </span>
    </div>
  )
}
