import { useEffect, useState, useCallback } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { MushafPage } from '../mushaf/MushafPage'
import { DualPageView } from '../mushaf/DualPageView'
import { AudioPlayer } from '../audio/AudioPlayer'
import { TranslationPanel } from '../translation/TranslationPanel'
import { TafsirDrawer } from '../translation/TafsirDrawer'
import { AyahMenu } from '../bookmarks/AyahMenu'
import { PageSlider } from '../navigation/PageSlider'
import { SurahIndex } from '../navigation/SurahIndex'
import { JuzSelector } from '../navigation/JuzSelector'
import { IstiAdha } from '../common/IstiAdha'
import { useQuranStore } from '../../stores/quranStore'
import { useSettingsStore } from '../../stores/settingsStore'
import { useSwipe, useKeyboardNav, useOrientationDetect } from '../../hooks/useSwipe'
import { updateStreak } from '../../db'
import clsx from 'clsx'

export function ReadView() {
  const {
    currentPage, setPage, isDualPage, toggleDualPage,
    showTranslationPanel, setShowTranslation,
    showTafsirDrawer, showPageSlider, setShowPageSlider,
    showSurahIndex, setShowSurahIndex,
    showJuzSelector, setShowJuzSelector,
    showAyahMenu, showIstiAdha, dismissIstiAdha,
  } = useQuranStore()
  const { settings, updateSetting } = useSettingsStore()
  const [direction, setDirection] = useState(0)
  const [showControls, setShowControls] = useState(true)
  const isDualLayout = useOrientationDetect()

  useEffect(() => {
    toggleDualPage(isDualLayout)
  }, [isDualLayout, toggleDualPage])

  // Save last page and track streak
  useEffect(() => {
    updateSetting('lastPage', currentPage)
    updateStreak()
  }, [currentPage])

  // Check if we should show IstiAdha (not read in 24h)
  useEffect(() => {
    const lastRead = settings.lastReadDate
    const today = new Date().toDateString()
    const yesterday = new Date(Date.now() - 86400000).toDateString()
    if (lastRead !== today && lastRead !== yesterday && lastRead !== '') {
      useQuranStore.setState({ showIstiAdha: true })
    }
    updateSetting('lastReadDate', today)
  }, [])

  const goNext = useCallback(() => {
    setDirection(1)
    const inc = isDualPage ? 2 : 1
    setPage(Math.min(604, currentPage + inc))
  }, [currentPage, isDualPage, setPage])

  const goPrev = useCallback(() => {
    setDirection(-1)
    const dec = isDualPage ? 2 : 1
    setPage(Math.max(1, currentPage - dec))
  }, [currentPage, isDualPage, setPage])

  const swipeRef = useSwipe({ onSwipeLeft: goNext, onSwipeRight: goPrev })
  useKeyboardNav(goPrev, goNext)

  const variants = {
    enter: (d: number) => ({ x: d > 0 ? 60 : -60, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (d: number) => ({ x: d > 0 ? -60 : 60, opacity: 0 }),
  }

  const transition = settings.reduceMotion
    ? { duration: 0 }
    : { duration: 0.25 }

  return (
    <div className="flex-1 flex flex-col overflow-hidden relative bg-primary">
      {/* Top toolbar */}
      <div className={clsx(
        'flex items-center justify-between px-3 py-2 border-b border-theme bg-primary z-20 transition-all',
        'safe-top'
      )}>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSurahIndex(true)}
            className="flex items-center gap-1.5 text-sm text-sub hover:text-gold transition-colors px-2 py-1 rounded-lg hover:bg-secondary"
          >
            <span>📚</span>
            <span>Surahs</span>
          </button>
          <button
            onClick={() => setShowJuzSelector(true)}
            className="flex items-center gap-1.5 text-sm text-sub hover:text-gold transition-colors px-2 py-1 rounded-lg hover:bg-secondary"
          >
            <span>📦</span>
            <span>Juz</span>
          </button>
        </div>

        <button
          onClick={() => setShowPageSlider(true)}
          className="flex items-center gap-1.5 bg-secondary px-3 py-1 rounded-full border border-theme hover:border-gold/50 transition-colors"
        >
          <span className="text-sub text-xs">Page</span>
          <span className="text-gold font-bold text-sm">{currentPage}</span>
          <span className="text-sub text-xs">/ 604</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowTranslation(!showTranslationPanel)}
            className={clsx(
              'flex items-center gap-1 text-sm px-2 py-1 rounded-lg transition-colors',
              showTranslationPanel ? 'text-gold bg-gold/10' : 'text-sub hover:text-main hover:bg-secondary'
            )}
          >
            <span>💬</span>
          </button>
          <button
            onClick={() => toggleDualPage(!isDualPage)}
            className={clsx(
              'hidden md:flex items-center gap-1 text-sm px-2 py-1 rounded-lg transition-colors',
              isDualPage ? 'text-gold bg-gold/10' : 'text-sub hover:text-main hover:bg-secondary'
            )}
          >
            <span>{isDualPage ? '📄' : '📋'}</span>
          </button>
        </div>
      </div>

      {/* Page content */}
      <div ref={swipeRef} className="flex-1 overflow-hidden relative p-2 md:p-4">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={currentPage}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={transition}
            className="h-full"
          >
            {isDualPage ? (
              <DualPageView currentPage={currentPage} className="h-full" />
            ) : (
              <MushafPage pageNumber={currentPage} className="h-full" />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Previous/Next arrows */}
        <button
          onClick={goPrev}
          disabled={currentPage <= 1}
          className="absolute right-1 top-1/2 -translate-y-1/2 w-8 h-16 flex items-center justify-center text-sub/40 hover:text-main/60 hover:bg-secondary/50 rounded-lg transition-all disabled:opacity-0"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
        <button
          onClick={goNext}
          disabled={currentPage >= 604}
          className="absolute left-1 top-1/2 -translate-y-1/2 w-8 h-16 flex items-center justify-center text-sub/40 hover:text-main/60 hover:bg-secondary/50 rounded-lg transition-all disabled:opacity-0"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      </div>

      {/* Overlays */}
      <TranslationPanel />
      <AudioPlayer />
      {showTafsirDrawer && <TafsirDrawer />}
      {showAyahMenu && <AyahMenu />}
      {showPageSlider && <PageSlider onClose={() => setShowPageSlider(false)} />}
      {showSurahIndex && <SurahIndex onClose={() => setShowSurahIndex(false)} />}
      {showJuzSelector && <JuzSelector onClose={() => setShowJuzSelector(false)} />}
      {showIstiAdha && <IstiAdha onDismiss={dismissIstiAdha} />}
    </div>
  )
}
