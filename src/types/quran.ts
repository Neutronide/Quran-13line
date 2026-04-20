export interface Surah {
  number: number
  name: string
  englishName: string
  englishNameTranslation: string
  numberOfAyahs: number
  revelationType: 'Meccan' | 'Medinan'
  startPage?: number
}

export interface Juz {
  juzNumber: number
  verseMapping: Record<string, string>
  firstVerse: { chapter: number; verse: number }
  lastVerse: { chapter: number; verse: number }
  versesCount: number
}

export interface Word {
  id: number
  position: number
  text_uthmani: string
  text_indopak?: string
  text_simple?: string
  transliteration?: string
  translation?: string
  charTypeName?: 'word' | 'end' | 'pause' | 'sajdah' | 'rub-el-hizb' | 'hizb'
  lineNumber?: number
  pageNumber?: number
  audioUrl?: string
}

export interface Ayah {
  id: number
  verseNumber: number
  verseKey: string
  surahNumber: number
  surahName?: string
  surahNameArabic?: string
  juzNumber: number
  pageNumber: number
  textUthmani: string
  textIndopak?: string
  words?: Word[]
  hasBookmark?: boolean
  hasSajda?: boolean
  sajdaType?: 'recommended' | 'obligatory'
  translation?: string
}

export interface QuranPage {
  pageNumber: number
  verses: Ayah[]
  surahInfo?: Array<{ surahNumber: number; surahName: string; arabicName: string }>
}

export interface SearchResult {
  type: 'surah' | 'ayah' | 'juz' | 'page' | 'translation'
  surahNumber?: number
  ayahNumber?: number
  pageNumber?: number
  juzNumber?: number
  text?: string
  matchText?: string
  surahName?: string
  surahNameArabic?: string
}

export interface Reciter {
  id: string
  name: string
  arabicName: string
  style: 'Murattal' | 'Mujawwad'
  identifier: string
}

export interface Translation {
  id: number
  name: string
  authorName: string
  language: string
  languageCode: string
}

export interface TafsirData {
  ayahKey: string
  text: string
  source: string
}

export const RECITERS: Reciter[] = [
  { id: '1', name: 'Mishary Rashid Alafasy', arabicName: 'مشاري راشد العفاسي', style: 'Murattal', identifier: 'ar.alafasy' },
  { id: '2', name: 'Abdul Basit Abdul Samad', arabicName: 'عبد الباسط عبد الصمد', style: 'Murattal', identifier: 'ar.abdulbasitmurattal' },
  { id: '3', name: 'Maher Al-Muaiqly', arabicName: 'ماهر المعيقلي', style: 'Murattal', identifier: 'ar.mahermuaiqly' },
  { id: '4', name: 'Abdurrahman Al-Sudais', arabicName: 'عبدالرحمن السديس', style: 'Murattal', identifier: 'ar.abdurrahmaansudais' },
  { id: '5', name: "Mahmoud Khalil Al-Husary", arabicName: 'محمود خليل الحصري', style: 'Murattal', identifier: 'ar.husary' },
  { id: '6', name: 'Mohamed Siddiq Al-Minshawi', arabicName: 'محمد صديق المنشاوي', style: 'Murattal', identifier: 'ar.minshawi' },
  { id: '7', name: 'Saad Al-Ghamdi', arabicName: 'سعد الغامدي', style: 'Murattal', identifier: 'ar.saoodshuraym' },
  { id: '8', name: 'Ibrahim Al-Akhdar', arabicName: 'إبراهيم الأخضر', style: 'Murattal', identifier: 'ar.ibrahimakhdar' },
]

export const TRANSLATIONS: Translation[] = [
  { id: 131, name: 'Sahih International', authorName: 'Saheeh International', language: 'English', languageCode: 'en' },
  { id: 85, name: 'Pickthall', authorName: 'Mohammad Marmaduke Pickthall', language: 'English', languageCode: 'en' },
  { id: 38, name: 'Yusuf Ali', authorName: 'Abdullah Yusuf Ali', language: 'English', languageCode: 'en' },
  { id: 20, name: 'Dr. Mustafa Khattab', authorName: 'Dr. Mustafa Khattab', language: 'English', languageCode: 'en' },
  { id: 84, name: 'Hilali & Khan', authorName: 'Muhammad Taqi-ud-Din al-Hilali', language: 'English', languageCode: 'en' },
  { id: 97, name: 'Fateh Muhammad Jalandhari (Urdu)', authorName: 'Fateh Muhammad Jalandhari', language: 'Urdu', languageCode: 'ur' },
  { id: 31, name: 'Hamidullah (French)', authorName: 'Muhammad Hamidullah', language: 'French', languageCode: 'fr' },
]

export type Theme = 'day' | 'sepia' | 'night'
export type ScriptType = 'uthmani' | 'indopak'
export type NavTab = 'read' | 'search' | 'bookmarks' | 'hifz' | 'settings'

export interface UserSettings {
  theme: Theme
  fontSize: number
  scriptType: ScriptType
  selectedTranslation: number
  selectedReciter: string
  showTranslation: boolean
  showTajweed: boolean
  dyslexiaSpacing: boolean
  reduceMotion: boolean
  audioSpeed: number
  lastPage: number
  lastAyahKey: string
  lastScrollPosition: number
  dailyGoalPages: number
  prayerCalculationMethod: number
  hasSeenIstiAdha: boolean
  lastReadDate: string
}

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'day',
  fontSize: 26,
  scriptType: 'uthmani',
  selectedTranslation: 131,
  selectedReciter: 'ar.alafasy',
  showTranslation: false,
  showTajweed: false,
  dyslexiaSpacing: false,
  reduceMotion: false,
  audioSpeed: 1,
  lastPage: 1,
  lastAyahKey: '1:1',
  lastScrollPosition: 0,
  dailyGoalPages: 4,
  prayerCalculationMethod: 2,
  hasSeenIstiAdha: false,
  lastReadDate: '',
}
