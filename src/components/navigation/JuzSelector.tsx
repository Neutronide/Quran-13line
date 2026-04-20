import { useQuranStore } from '../../stores/quranStore'
import { getJuzPageNumber } from '../../api/quran'

interface JuzSelectorProps {
  onClose: () => void
}

const JUZ_SURAHS: Record<number, string> = {
  1: 'Al-Fatiha', 2: 'Al-Baqarah', 3: 'Al-Baqarah', 4: 'Al-Imran', 5: 'An-Nisa',
  6: 'An-Nisa', 7: 'Al-Maidah', 8: 'Al-Anam', 9: 'Al-Araf', 10: 'Al-Anfal',
  11: 'At-Tawbah', 12: 'Hud', 13: 'Yusuf', 14: 'Al-Hijr', 15: 'Al-Isra',
  16: 'Al-Kahf', 17: 'Al-Anbiya', 18: 'Al-Muminun', 19: 'Al-Furqan', 20: 'An-Naml',
  21: 'Al-Ankabut', 22: 'Al-Ahzab', 23: 'Ya-Sin', 24: 'Az-Zumar', 25: 'Fussilat',
  26: 'Al-Ahqaf', 27: 'Adh-Dhariyat', 28: 'Al-Mujadila', 29: 'Al-Mulk', 30: 'An-Naba',
}

const JUZ_ARABIC: Record<number, string> = {
  1: 'الم', 2: 'سيقول', 3: 'تلك الرسل', 4: 'لن تنالوا', 5: 'والمحصنات',
  6: 'لا يحب الله', 7: 'وإذا سمعوا', 8: 'ولو أننا', 9: 'قال الملأ',
  10: 'واعلموا', 11: 'يعتذرون', 12: 'وما من دابة', 13: 'وما أبرئ',
  14: 'ربما', 15: 'سبحان الذي', 16: 'قال ألم', 17: 'اقترب', 18: 'قد أفلح',
  19: 'وقال الذين', 20: 'أمن خلق', 21: 'اتل ما أوحي', 22: 'ومن يقنت',
  23: 'وما لي', 24: 'فمن أظلم', 25: 'إليه يرد', 26: 'حم', 27: 'قال فما خطبكم',
  28: 'قد سمع الله', 29: 'تبارك الذي', 30: 'عم يتساءلون',
}

export function JuzSelector({ onClose }: JuzSelectorProps) {
  const { setPage } = useQuranStore()

  const handleJump = (juz: number) => {
    setPage(getJuzPageNumber(juz))
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-primary">
      <div className="flex items-center gap-3 p-4 border-b border-theme safe-top">
        <button onClick={onClose} className="text-sub hover:text-main p-1">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <h2 className="text-main font-semibold flex-1">Juz Selector</h2>
        <span className="font-quran text-gold text-sm">اختيار الجزء</span>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
          {Array.from({ length: 30 }, (_, i) => i + 1).map((juz) => (
            <button
              key={juz}
              onClick={() => handleJump(juz)}
              className="flex flex-col items-center gap-1 p-3 rounded-xl border border-theme bg-secondary hover:border-gold/50 hover:bg-accent/10 transition-all"
            >
              <span className="text-sub text-xs">Juz</span>
              <span className="text-gold font-bold text-xl">{juz}</span>
              <span className="font-quran text-quran-color text-xs text-center leading-tight">{JUZ_ARABIC[juz]}</span>
              <span className="text-sub text-[10px] text-center leading-tight">{JUZ_SURAHS[juz]}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
