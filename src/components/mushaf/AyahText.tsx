import { useState, useRef } from 'react'
import type { Ayah } from '../../types/quran'
import { useAudioStore } from '../../stores/audioStore'
import { useBookmarkStore } from '../../stores/bookmarkStore'
import { useSettingsStore } from '../../stores/settingsStore'
import { useQuranStore } from '../../stores/quranStore'
import clsx from 'clsx'

interface AyahTextProps {
  ayah: Ayah
  showTajweed?: boolean
  hifzMode?: boolean
  hifzRevealed?: boolean
}

const AYAH_END = '\u06DD'

export function AyahText({ ayah, showTajweed, hifzMode, hifzRevealed }: AyahTextProps) {
  const { currentAyahKey, isPlaying } = useAudioStore()
  const { isBookmarked } = useBookmarkStore()
  const { settings } = useSettingsStore()
  const { selectAyah, setShowAyahMenu, setShowTafsir } = useQuranStore()
  const [wordTap, setWordTap] = useState<{ word: string; translation: string; transliteration: string } | null>(null)
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const isHighlighted = isPlaying && currentAyahKey === ayah.verseKey
  const bookmarked = isBookmarked(ayah.verseKey)
  const getNoteForAyah = useBookmarkStore((s) => s.getNoteForAyah)
  const hasNote = !!getNoteForAyah(ayah.verseKey)

  const fontSize = settings.fontSize

  const handleLongPress = (e: React.TouchEvent | React.MouseEvent) => {
    const rect = (e.target as HTMLElement).getBoundingClientRect()
    selectAyah(ayah.verseKey, { x: rect.left, y: rect.top })
    setShowAyahMenu(true)
  }

  const handleMouseDown = () => {
    longPressTimer.current = setTimeout(() => {
      setShowAyahMenu(true)
      selectAyah(ayah.verseKey)
    }, 600)
  }

  const handleMouseUp = () => {
    clearTimeout(longPressTimer.current)
  }

  const handleWordTap = (word: { text_uthmani: string; translation?: string; transliteration?: string }) => {
    if (word.translation || word.transliteration) {
      setWordTap({
        word: word.text_uthmani,
        translation: word.translation || '',
        transliteration: word.transliteration || '',
      })
    }
  }

  const renderText = () => {
    if (hifzMode && !hifzRevealed) {
      // Show first 2 words, hide rest
      const words = ayah.words || []
      const visibleWords = words.slice(0, 2).map((w) => w.text_uthmani).join(' ')
      const hiddenCount = words.length - 2
      return (
        <span>
          <span>{visibleWords} </span>
          {hiddenCount > 0 && (
            <span className="inline-block bg-secondary rounded px-4 py-0.5 text-sm text-sub cursor-pointer select-none">
              ████████
            </span>
          )}
        </span>
      )
    }

    if (ayah.words && ayah.words.length > 0) {
      return ayah.words.map((word, i) => {
        if (word.charTypeName === 'end') {
          return (
            <span key={i} className="text-gold mx-1 select-none" style={{ fontSize: fontSize * 0.75 }}>
              {' '}{AYAH_END}{ayah.verseNumber}{' '}
            </span>
          )
        }
        return (
          <span
            key={i}
            className={clsx(
              'cursor-pointer hover:bg-gold/10 rounded px-0.5 transition-colors',
              showTajweed && getTajweedClass(word.text_uthmani)
            )}
            onClick={() => handleWordTap(word)}
          >
            {word.text_uthmani}{' '}
          </span>
        )
      })
    }

    // Fallback: render text with end marker
    return (
      <>
        {ayah.textUthmani}
        <span className="text-gold mx-1" style={{ fontSize: fontSize * 0.75 }}>
          {' '}{AYAH_END}{ayah.verseNumber}{' '}
        </span>
      </>
    )
  }

  return (
    <div className="relative group">
      {(bookmarked || hasNote) && (
        <div className="absolute -right-1 top-0 flex gap-0.5 z-10">
          {bookmarked && <span className="w-1.5 h-1.5 rounded-full bg-gold block" title="Bookmarked" />}
          {hasNote && <span className="w-1.5 h-1.5 rounded-full bg-accent-light block" title="Has note" />}
        </div>
      )}
      <span
        className={clsx(
          'font-quran inline leading-loose cursor-pointer rounded-sm transition-all duration-300',
          isHighlighted && 'ayah-highlight px-1'
        )}
        style={{ fontSize: `${fontSize}px` }}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleMouseDown}
        onTouchEnd={handleMouseUp}
        dir="rtl"
      >
        {renderText()}
      </span>

      {wordTap && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={() => setWordTap(null)}
        >
          <div
            className="bg-primary border border-theme rounded-xl p-4 shadow-2xl max-w-xs w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center mb-3">
              <span className="font-quran text-3xl text-quran-color">{wordTap.word}</span>
            </div>
            {wordTap.transliteration && (
              <p className="text-center text-sub italic text-sm mb-1">{wordTap.transliteration}</p>
            )}
            {wordTap.translation && (
              <p className="text-center text-main font-medium">{wordTap.translation}</p>
            )}
            <button
              className="mt-3 w-full text-xs text-sub hover:text-main transition-colors"
              onClick={() => setWordTap(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function getTajweedClass(text: string): string {
  const char = text[0]
  const qalqalahLetters = ['ق', 'ط', 'ب', 'ج', 'د']
  if (qalqalahLetters.some((l) => text.includes(l))) return 'tajweed-qalqalah'
  if (text.includes('ّ')) return 'tajweed-ghunnah'
  if (text.includes('ـ')) return 'tajweed-madd'
  return ''
}
