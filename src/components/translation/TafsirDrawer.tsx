import { useState, useEffect } from 'react'
import { fetchTafsir } from '../../api/quran'
import { useQuranStore } from '../../stores/quranStore'
import type { TafsirData } from '../../types/quran'
import clsx from 'clsx'

export function TafsirDrawer() {
  const { showTafsirDrawer, selectedAyahKey, setShowTafsir } = useQuranStore()
  const [tafsir, setTafsir] = useState<TafsirData | null>(null)
  const [loading, setLoading] = useState(false)
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    if (!showTafsirDrawer || !selectedAyahKey) return
    setLoading(true)
    setExpanded(false)
    fetchTafsir(selectedAyahKey)
      .then(setTafsir)
      .finally(() => setLoading(false))
  }, [showTafsirDrawer, selectedAyahKey])

  if (!showTafsirDrawer) return null

  const getSummary = (text: string) => {
    if (!text) return ''
    const sentences = text.split(/(?<=[.!?])\s+/)
    return sentences.slice(0, 4).join(' ')
  }

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/30" onClick={() => setShowTafsir(false)} />
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-primary rounded-t-2xl shadow-2xl safe-bottom max-h-[70vh] flex flex-col">
        <div className="flex items-center justify-between px-4 py-3 border-b border-theme flex-shrink-0">
          <div>
            <h3 className="text-main font-semibold">Tafsir</h3>
            {selectedAyahKey && (
              <p className="text-sub text-xs">{tafsir?.source || 'Ibn Kathir (English)'} · {selectedAyahKey}</p>
            )}
          </div>
          <button onClick={() => setShowTafsir(false)} className="text-sub hover:text-main p-1">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="w-6 h-6 rounded-full border-2 border-gold border-t-transparent animate-spin" />
            </div>
          ) : tafsir ? (
            <div>
              <p className="text-main text-sm leading-relaxed">
                {expanded ? tafsir.text : getSummary(tafsir.text)}
              </p>
              {!expanded && tafsir.text.length > getSummary(tafsir.text).length && (
                <button
                  onClick={() => setExpanded(true)}
                  className="mt-3 text-gold text-sm hover:underline"
                >
                  Read full tafsir →
                </button>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-sub text-sm">No tafsir available for this verse</p>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
