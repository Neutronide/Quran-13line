import { useState } from 'react'
import { useQuranStore } from '../../stores/quranStore'
import { useBookmarkStore } from '../../stores/bookmarkStore'
import { useAudioStore } from '../../stores/audioStore'
import { useSettingsStore } from '../../stores/settingsStore'
import { useQuranPage } from '../../hooks/useQuranPage'
import { BOOKMARK_CATEGORIES } from '../../types/user'
import clsx from 'clsx'

export function AyahMenu() {
  const { showAyahMenu, selectedAyahKey, setShowAyahMenu, setShowTafsir, currentPage } = useQuranStore()
  const { toggleBookmark, isBookmarked, saveAyahNote, getNoteForAyah } = useBookmarkStore()
  const { play } = useAudioStore()
  const { settings } = useSettingsStore()
  const { data } = useQuranPage(currentPage)
  const [showNoteInput, setShowNoteInput] = useState(false)
  const [noteText, setNoteText] = useState('')

  if (!showAyahMenu || !selectedAyahKey) return null

  const [surahNum, ayahNum] = selectedAyahKey.split(':').map(Number)
  const ayah = data?.verses.find((v) => v.verseKey === selectedAyahKey)
  const bookmarked = isBookmarked(selectedAyahKey)
  const existingNote = getNoteForAyah(selectedAyahKey)

  const handleBookmark = async () => {
    if (!ayah) return
    await toggleBookmark({
      ayahKey: selectedAyahKey,
      surahNumber: surahNum,
      ayahNumber: ayahNum,
      surahName: ayah.surahName || '',
      pageNumber: currentPage,
      category: 'general',
      textSnippet: ayah.textUthmani.slice(0, 50),
    })
    setShowAyahMenu(false)
  }

  const handleSaveNote = async () => {
    if (!noteText.trim() || !ayah) return
    await saveAyahNote({
      ayahKey: selectedAyahKey,
      surahNumber: surahNum,
      ayahNumber: ayahNum,
      pageNumber: currentPage,
      text: noteText,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    })
    setShowNoteInput(false)
    setNoteText('')
    setShowAyahMenu(false)
  }

  const handleShare = () => {
    const text = `Quran ${selectedAyahKey}: Read at page ${currentPage}`
    if (navigator.share) {
      navigator.share({ title: `Quran ${selectedAyahKey}`, text, url: window.location.href })
    } else {
      navigator.clipboard.writeText(text)
    }
    setShowAyahMenu(false)
  }

  const handleAudio = () => {
    play(selectedAyahKey, settings.selectedReciter)
    setShowAyahMenu(false)
  }

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/30" onClick={() => setShowAyahMenu(false)} />
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-primary rounded-t-2xl shadow-2xl safe-bottom">
        <div className="flex items-center justify-between px-4 py-3 border-b border-theme">
          <div>
            <h3 className="text-main font-semibold text-sm">Ayah {selectedAyahKey}</h3>
            {ayah?.translation && (
              <p className="text-sub text-xs line-clamp-2 mt-0.5">{ayah.translation}</p>
            )}
          </div>
          <button onClick={() => setShowAyahMenu(false)} className="text-sub hover:text-main p-1">×</button>
        </div>

        {showNoteInput ? (
          <div className="p-4">
            <textarea
              className="w-full bg-secondary text-main rounded-xl p-3 text-sm resize-none border border-theme focus:border-gold/50 outline-none"
              rows={3}
              placeholder="Add your note..."
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              defaultValue={existingNote?.text}
              autoFocus
            />
            <div className="flex gap-2 mt-2">
              <button onClick={() => setShowNoteInput(false)} className="flex-1 py-2 rounded-xl border border-theme text-sub text-sm">Cancel</button>
              <button onClick={handleSaveNote} className="flex-1 py-2 rounded-xl bg-accent text-gold text-sm font-medium">Save Note</button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-2 p-4">
            <ActionBtn
              icon={bookmarked ? '🔖' : '🏷️'}
              label={bookmarked ? 'Bookmarked' : 'Bookmark'}
              onClick={handleBookmark}
              active={bookmarked}
            />
            <ActionBtn
              icon="📝"
              label={existingNote ? 'Edit Note' : 'Add Note'}
              onClick={() => { setNoteText(existingNote?.text || ''); setShowNoteInput(true) }}
            />
            <ActionBtn icon="🔊" label="Play Audio" onClick={handleAudio} />
            <ActionBtn
              icon="📖"
              label="Tafsir"
              onClick={() => { setShowTafsir(true); setShowAyahMenu(false) }}
            />
            <ActionBtn icon="📤" label="Share" onClick={handleShare} />
          </div>
        )}
      </div>
    </>
  )
}

function ActionBtn({ icon, label, onClick, active }: {
  icon: string; label: string; onClick: () => void; active?: boolean
}) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        'flex flex-col items-center gap-1 p-3 rounded-xl border transition-colors',
        active
          ? 'border-gold/50 bg-gold/10 text-gold'
          : 'border-theme text-sub hover:border-gold/30 hover:text-main'
      )}
    >
      <span className="text-xl">{icon}</span>
      <span className="text-[10px] text-center leading-tight">{label}</span>
    </button>
  )
}
