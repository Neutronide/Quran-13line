import { useState, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchSurahs, getSurahStartPage } from '../../api/quran'
import { useQuranStore } from '../../stores/quranStore'
import clsx from 'clsx'

interface SurahIndexProps {
  onClose: () => void
}

export function SurahIndex({ onClose }: SurahIndexProps) {
  const [search, setSearch] = useState('')
  const { setPage, setShowSurahIndex } = useQuranStore()
  const { data: surahs = [] } = useQuery({
    queryKey: ['surahs'],
    queryFn: fetchSurahs,
    staleTime: Infinity,
  })

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    if (!q) return surahs
    return surahs.filter(
      (s) =>
        s.englishName.toLowerCase().includes(q) ||
        s.name.includes(q) ||
        s.englishNameTranslation.toLowerCase().includes(q) ||
        String(s.number).includes(q)
    )
  }, [surahs, search])

  const handleJump = (surahNumber: number) => {
    setPage(getSurahStartPage(surahNumber))
    setShowSurahIndex(false)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-primary">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-theme safe-top">
        <button onClick={onClose} className="text-sub hover:text-main p-1">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <h2 className="text-main font-semibold flex-1">Surah Index</h2>
        <span className="font-quran text-gold text-sm">فهرس السور</span>
      </div>

      {/* Search */}
      <div className="px-4 py-2 border-b border-theme">
        <input
          type="search"
          placeholder="Search surah..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-secondary text-main placeholder-sub rounded-xl px-4 py-2 text-sm outline-none border border-theme focus:border-gold/50"
          autoFocus
        />
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto divide-y divide-theme">
        {filtered.map((surah) => (
          <button
            key={surah.number}
            onClick={() => handleJump(surah.number)}
            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-secondary transition-colors text-left"
          >
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
              style={{ background: 'var(--accent)', color: 'var(--gold)' }}
            >
              {surah.number}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-main font-medium text-sm truncate">{surah.englishName}</span>
                <span
                  className={clsx(
                    'text-[10px] px-1.5 py-0.5 rounded-full flex-shrink-0',
                    surah.revelationType === 'Meccan'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-800'
                  )}
                >
                  {surah.revelationType}
                </span>
              </div>
              <div className="text-sub text-xs mt-0.5">{surah.englishNameTranslation} · {surah.numberOfAyahs} verses</div>
            </div>
            <span className="font-quran text-base text-gold flex-shrink-0">{surah.name}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
