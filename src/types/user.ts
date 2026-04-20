export interface Bookmark {
  id?: number
  ayahKey: string
  surahNumber: number
  ayahNumber: number
  surahName: string
  pageNumber: number
  label?: string
  category: BookmarkCategory
  note?: string
  createdAt: number
  textSnippet?: string
}

export type BookmarkCategory = 'favourite' | 'memorising' | 'reflection' | 'general'

export interface BookmarkCategoryInfo {
  id: BookmarkCategory
  label: string
  color: string
  arabicLabel: string
}

export const BOOKMARK_CATEGORIES: BookmarkCategoryInfo[] = [
  { id: 'favourite', label: 'Favourite', arabicLabel: 'المفضلة', color: '#e63946' },
  { id: 'memorising', label: 'Memorising', arabicLabel: 'الحفظ', color: '#2a9d8f' },
  { id: 'reflection', label: 'For Reflection', arabicLabel: 'للتدبر', color: '#e9c46a' },
  { id: 'general', label: 'General', arabicLabel: 'عام', color: '#6c757d' },
]

export interface AyahNote {
  id?: number
  ayahKey: string
  surahNumber: number
  ayahNumber: number
  pageNumber: number
  text: string
  createdAt: number
  updatedAt: number
}

export interface HifzPage {
  pageNumber: number
  status: HifzStatus
  lastReviewed?: number
  nextReview?: number
  correctStreak: number
  totalAttempts: number
  correctAttempts: number
}

export type HifzStatus = 'not_started' | 'in_progress' | 'memorised'

export interface HifzSession {
  id?: number
  date: number
  pagesStudied: number[]
  ayahsStudied: string[]
  correctCount: number
  incorrectCount: number
  durationMinutes: number
}

export interface DhikrPreset {
  id: string
  arabicText: string
  transliteration: string
  translation: string
  target: number
  color: string
}

export const DHIKR_PRESETS: DhikrPreset[] = [
  { id: 'subhanallah', arabicText: 'سُبْحَانَ اللَّهِ', transliteration: 'SubhanAllah', translation: 'Glory be to Allah', target: 33, color: '#2a9d8f' },
  { id: 'alhamdulillah', arabicText: 'الْحَمْدُ لِلَّهِ', transliteration: 'Alhamdulillah', translation: 'Praise be to Allah', target: 33, color: '#e9c46a' },
  { id: 'allahuakbar', arabicText: 'اللَّهُ أَكْبَرُ', transliteration: 'Allahu Akbar', translation: 'Allah is the Greatest', target: 34, color: '#e76f51' },
  { id: 'astaghfirullah', arabicText: 'أَسْتَغْفِرُ اللَّهَ', transliteration: "Astaghfirullah", translation: 'I seek forgiveness from Allah', target: 100, color: '#457b9d' },
]

export interface PrayerTime {
  fajr: string
  sunrise: string
  dhuhr: string
  asr: string
  maghrib: string
  isha: string
  date: string
}

export interface StreakData {
  currentStreak: number
  longestStreak: number
  lastDate: string
  pagesReadToday: number
}
