import { useEffect, useState } from 'react'
import { useQuranStore } from '../../stores/quranStore'
import { useSettingsStore } from '../../stores/settingsStore'
import type { Ayah } from '../../types/quran'
import clsx from 'clsx'

// Curated list of beautiful ayahs
const FEATURED_AYAHS = [
  { surah: 2, ayah: 255, name: 'Ayat al-Kursi', page: 42 },
  { surah: 3, ayah: 173, name: 'Al Imran', page: 71 },
  { surah: 55, ayah: 13, name: 'Ar-Rahman', page: 531 },
  { surah: 94, ayah: 5, name: 'Ash-Sharh', page: 596 },
  { surah: 2, ayah: 286, name: 'Al-Baqarah', page: 49 },
  { surah: 65, ayah: 3, name: 'At-Talaq', page: 558 },
  { surah: 13, ayah: 28, name: 'Ar-Ra\'d', page: 252 },
  { surah: 39, ayah: 53, name: 'Az-Zumar', page: 464 },
  { surah: 3, ayah: 139, name: 'Al Imran', page: 67 },
  { surah: 16, ayah: 128, name: 'An-Nahl', page: 281 },
]

interface AyahData {
  text: string
  translation: string
  reference: string
  page: number
}

export function AyahOfDay({ onDismiss }: { onDismiss: () => void }) {
  const [ayah, setAyah] = useState<AyahData | null>(null)
  const [loading, setLoading] = useState(true)
  const { setPage } = useQuranStore()
  const { setActiveTab } = useSettingsStore()

  useEffect(() => {
    const today = new Date().toDateString()
    const cached = localStorage.getItem('ayah_of_day')
    if (cached) {
      try {
        const { data, date } = JSON.parse(cached)
        if (date === today) { setAyah(data); setLoading(false); return }
      } catch {}
    }

    const idx = new Date().getDate() % FEATURED_AYAHS.length
    const featured = FEATURED_AYAHS[idx]

    fetch(`https://api.alquran.cloud/v1/ayah/${featured.surah}:${featured.ayah}/en.sahih`)
      .then((r) => r.json())
      .then((data) => {
        const a = data.data
        return fetch(`https://api.alquran.cloud/v1/ayah/${featured.surah}:${featured.ayah}/quran-uthmani`)
          .then((r) => r.json())
          .then((arabic) => {
            const d: AyahData = {
              text: arabic.data.text,
              translation: a.text,
              reference: `${featured.name} (${featured.surah}:${featured.ayah})`,
              page: featured.page,
            }
            setAyah(d)
            localStorage.setItem('ayah_of_day', JSON.stringify({ data: d, date: today }))
          })
      })
      .catch(() => {
        setAyah({
          text: 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ',
          translation: 'In the name of Allah, the Entirely Merciful, the Especially Merciful.',
          reference: 'Al-Fatiha (1:1)',
          page: 1,
        })
      })
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-primary rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden">
        <div className="bg-accent px-6 py-4 text-center">
          <div className="text-gold text-xs font-medium mb-1">AYAH OF THE DAY</div>
          <div className="font-quran text-gold text-sm">آية اليوم</div>
        </div>

        <div className="p-6 text-center">
          {loading ? (
            <div className="py-8 flex justify-center">
              <div className="w-6 h-6 rounded-full border-2 border-gold border-t-transparent animate-spin" />
            </div>
          ) : ayah ? (
            <>
              <p className="font-quran text-quran-color text-xl leading-loose mb-4" dir="rtl">
                {ayah.text}
              </p>
              <p className="text-main text-sm leading-relaxed italic mb-3">"{ayah.translation}"</p>
              <p className="text-gold text-sm font-medium">{ayah.reference}</p>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={onDismiss}
                  className="flex-1 py-2.5 rounded-xl border border-theme text-sub text-sm hover:text-main transition-colors"
                >
                  Later
                </button>
                <button
                  onClick={() => {
                    setPage(ayah.page)
                    setActiveTab('read')
                    onDismiss()
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-accent text-gold text-sm font-medium"
                >
                  Read Page
                </button>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  )
}
