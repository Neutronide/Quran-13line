import { useState, useCallback, useRef } from 'react'
import { searchQuran, getSurahStartPage, getJuzPageNumber } from '../../api/quran'
import { useQuranStore } from '../../stores/quranStore'
import type { SearchResult } from '../../types/quran'
import clsx from 'clsx'

interface SearchModalProps {
  onClose: () => void
}

export function SearchModal({ onClose }: SearchModalProps) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const { setPage } = useQuranStore()
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const handleSearch = useCallback((q: string) => {
    setQuery(q)
    clearTimeout(debounceRef.current)
    if (!q.trim()) { setResults([]); return }
    debounceRef.current = setTimeout(async () => {
      setLoading(true)
      try {
        const r = await searchQuran(q)
        setResults(r)
      } finally {
        setLoading(false)
      }
    }, 400)
  }, [])

  const handleResultClick = (r: SearchResult) => {
    if (r.pageNumber) {
      setPage(r.pageNumber)
    } else if (r.juzNumber) {
      setPage(getJuzPageNumber(r.juzNumber))
    } else if (r.surahNumber) {
      setPage(getSurahStartPage(r.surahNumber))
    }
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-primary">
      <div className="flex items-center gap-3 p-4 border-b border-theme safe-top">
        <button onClick={onClose} className="text-sub hover:text-main p-1">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="flex-1 relative">
          <input
            type="search"
            placeholder="Search Quran, e.g. 2:255, Juz 5, Page 42..."
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full bg-secondary text-main placeholder-sub rounded-xl px-4 py-2.5 text-sm outline-none border border-theme focus:border-gold/50"
            autoFocus
          />
          {loading && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <div className="w-4 h-4 rounded-full border-2 border-gold border-t-transparent animate-spin" />
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {!query && (
          <div className="p-6 text-center">
            <div className="text-5xl mb-3">🔍</div>
            <p className="text-sub text-sm">Search by surah name, ayah reference (2:255),</p>
            <p className="text-sub text-sm">juz number, page number, or keyword</p>
            <div className="mt-4 flex flex-wrap gap-2 justify-center">
              {['Al-Fatiha', '2:255', 'Juz 30', 'Page 1'].map((hint) => (
                <button
                  key={hint}
                  onClick={() => handleSearch(hint)}
                  className="px-3 py-1.5 rounded-full bg-secondary text-sub text-xs hover:bg-accent/10 hover:text-gold transition-colors"
                >
                  {hint}
                </button>
              ))}
            </div>
          </div>
        )}

        {results.length > 0 && (
          <div className="divide-y divide-theme">
            {results.map((r, i) => (
              <button
                key={i}
                onClick={() => handleResultClick(r)}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-secondary transition-colors text-left"
              >
                <ResultIcon type={r.type} />
                <div className="flex-1 min-w-0">
                  <ResultLabel result={r} />
                </div>
                <svg className="w-4 h-4 text-sub flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            ))}
          </div>
        )}

        {query && !loading && results.length === 0 && (
          <div className="p-6 text-center">
            <p className="text-sub text-sm">No results for "{query}"</p>
          </div>
        )}
      </div>
    </div>
  )
}

function ResultIcon({ type }: { type: SearchResult['type'] }) {
  const icons: Record<string, string> = {
    surah: '📚',
    ayah: '📄',
    juz: '📦',
    page: '📖',
    translation: '💬',
  }
  return (
    <div className="w-9 h-9 rounded-xl bg-secondary flex items-center justify-center flex-shrink-0 text-lg">
      {icons[type] || '🔍'}
    </div>
  )
}

function ResultLabel({ result }: { result: SearchResult }) {
  const typeLabel: Record<string, string> = {
    surah: 'Surah',
    ayah: 'Verse',
    juz: 'Juz',
    page: 'Page',
    translation: 'Match',
  }
  return (
    <div>
      <div className="flex items-center gap-2">
        <span className="text-[10px] px-1.5 py-0.5 rounded bg-accent/20 text-gold">{typeLabel[result.type]}</span>
        <span className="text-main text-sm font-medium">
          {result.type === 'page' && `Page ${result.pageNumber}`}
          {result.type === 'juz' && `Juz ${result.juzNumber}`}
          {result.type === 'ayah' && `${result.surahNumber}:${result.ayahNumber}`}
          {result.type === 'translation' && `${result.surahNumber}:${result.ayahNumber}`}
          {result.type === 'surah' && result.surahName}
        </span>
      </div>
      {result.matchText && (
        <p
          className="text-sub text-xs mt-0.5 line-clamp-2"
          dangerouslySetInnerHTML={{ __html: result.matchText.replace(/<em>/g, '<mark class="bg-gold/20 text-main rounded px-0.5">').replace(/<\/em>/g, '</mark>') }}
        />
      )}
    </div>
  )
}
