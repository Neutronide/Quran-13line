import type { Ayah, QuranPage, Surah, Juz, SearchResult, TafsirData } from '../types/quran'

const QURAN_API = 'https://api.quran.com/api/v4'
const ALQURAN_CLOUD = 'https://api.alquran.cloud/v1'

async function fetchWithFallback<T>(primary: string, fallback: string, transform: (data: unknown) => T): Promise<T> {
  try {
    const res = await fetch(primary, { headers: { Accept: 'application/json' } })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    return transform(data)
  } catch (e) {
    const res = await fetch(fallback, { headers: { Accept: 'application/json' } })
    if (!res.ok) throw new Error(`Fallback failed: HTTP ${res.status}`)
    const data = await res.json()
    return transform(data)
  }
}

export async function fetchSurahs(): Promise<Surah[]> {
  try {
    const res = await fetch(`${QURAN_API}/chapters?language=en`)
    if (!res.ok) throw new Error()
    const data = await res.json()
    return data.chapters.map((c: Record<string, unknown>) => ({
      number: c.id as number,
      name: (c.name_arabic as string) || '',
      englishName: (c.name_simple as string) || '',
      englishNameTranslation: (c.translated_name as Record<string, string>)?.name || '',
      numberOfAyahs: c.verses_count as number,
      revelationType: (c.revelation_place as string) === 'makkah' ? 'Meccan' : 'Medinan',
      startPage: c.pages ? (c.pages as number[])[0] : undefined,
    }))
  } catch {
    const res = await fetch(`${ALQURAN_CLOUD}/surah`)
    const data = await res.json()
    return data.data.map((c: Record<string, unknown>) => ({
      number: c.number as number,
      name: c.name as string,
      englishName: c.englishName as string,
      englishNameTranslation: c.englishNameTranslation as string,
      numberOfAyahs: c.numberOfAyahs as number,
      revelationType: (c.revelationType as string) === 'Meccan' ? 'Meccan' : 'Medinan',
    }))
  }
}

export async function fetchPage(pageNumber: number, translationId = 131): Promise<QuranPage> {
  try {
    const url = `${QURAN_API}/verses/by_page/${pageNumber}?language=en&words=true&translations=${translationId}&word_fields=text_uthmani,line_number,transliteration&fields=text_uthmani,verse_number,verse_key,juz_number,hizb_number,rub_el_hizb&per_page=50`
    const res = await fetch(url)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()

    const surahsSeen = new Map<number, { surahName: string; arabicName: string }>()
    const verses: Ayah[] = data.verses.map((v: Record<string, unknown>) => {
      const [surahNum, ayahNum] = (v.verse_key as string).split(':').map(Number)
      const chapterData = (v.chapter as Record<string, unknown>) || {}
      const surahName = (chapterData.name_simple as string) || `Surah ${surahNum}`
      const arabicName = (chapterData.name_arabic as string) || ''
      if (!surahsSeen.has(surahNum)) surahsSeen.set(surahNum, { surahName, arabicName })

      const translationsArr = (v.translations as Array<Record<string, unknown>>) || []
      const translation = translationsArr[0]?.text as string | undefined

      const words: unknown[] = (v.words as unknown[]) || []
      return {
        id: v.id as number,
        verseNumber: ayahNum,
        verseKey: v.verse_key as string,
        surahNumber: surahNum,
        surahName,
        surahNameArabic: arabicName,
        juzNumber: v.juz_number as number,
        pageNumber,
        textUthmani: v.text_uthmani as string,
        translation,
        words: words.map((w) => {
          const wd = w as Record<string, unknown>
          return {
            id: wd.id as number,
            position: wd.position as number,
            text_uthmani: (wd.text_uthmani as string) || (wd.text as string) || '',
            transliteration: (wd.transliteration as Record<string, string>)?.text || '',
            translation: (wd.translation as Record<string, string>)?.text || '',
            charTypeName: wd.char_type_name as Word['charTypeName'],
            lineNumber: wd.line_number as number | undefined,
          }
        }),
      } as Ayah
    })

    const surahInfo = Array.from(surahsSeen.entries()).map(([num, info]) => ({
      surahNumber: num,
      surahName: info.surahName,
      arabicName: info.arabicName,
    }))

    return { pageNumber, verses, surahInfo }
  } catch {
    const res = await fetch(`${ALQURAN_CLOUD}/page/${pageNumber}/quran-uthmani`)
    if (!res.ok) throw new Error(`Failed to fetch page ${pageNumber}`)
    const data = await res.json()
    const verses: Ayah[] = data.data.ayahs.map((a: Record<string, unknown>) => {
      const surah = a.surah as Record<string, unknown>
      return {
        id: a.number as number,
        verseNumber: a.numberInSurah as number,
        verseKey: `${(surah.number as number)}:${a.numberInSurah as number}`,
        surahNumber: surah.number as number,
        surahName: surah.englishName as string,
        surahNameArabic: surah.name as string,
        juzNumber: a.juz as number,
        pageNumber,
        textUthmani: a.text as string,
        words: [],
      } as Ayah
    })
    return { pageNumber, verses }
  }
}

import type { Word } from '../types/quran'

export async function fetchPageWithLines(pageNumber: number): Promise<Map<number, Word[]>> {
  const lineMap = new Map<number, Word[]>()
  try {
    const url = `${QURAN_API}/verses/by_page/${pageNumber}?words=true&word_fields=text_uthmani,line_number,code_v2&per_page=50&fields=text_uthmani`
    const res = await fetch(url)
    if (!res.ok) return lineMap
    const data = await res.json()
    for (const verse of data.verses) {
      for (const word of verse.words || []) {
        const ln = word.line_number || 1
        if (!lineMap.has(ln)) lineMap.set(ln, [])
        lineMap.get(ln)!.push({
          id: word.id,
          position: word.position,
          text_uthmani: word.text_uthmani || word.text || '',
          charTypeName: word.char_type_name,
          lineNumber: ln,
        })
      }
    }
  } catch { /* return empty */ }
  return lineMap
}

export async function fetchJuzs(): Promise<Juz[]> {
  try {
    const res = await fetch(`${QURAN_API}/juzs`)
    if (!res.ok) throw new Error()
    const data = await res.json()
    return data.juzs.map((j: Record<string, unknown>) => ({
      juzNumber: j.juz_number as number,
      verseMapping: j.verse_mapping as Record<string, string>,
      firstVerse: j.first_verse_id ? { chapter: 0, verse: 0 } : extractFirstVerse(j.verse_mapping as Record<string, string>),
      lastVerse: { chapter: 0, verse: 0 },
      versesCount: j.verses_count as number,
    }))
  } catch {
    return Array.from({ length: 30 }, (_, i) => ({
      juzNumber: i + 1,
      verseMapping: {},
      firstVerse: { chapter: 1, verse: 1 },
      lastVerse: { chapter: 1, verse: 1 },
      versesCount: 0,
    }))
  }
}

function extractFirstVerse(mapping: Record<string, string>): { chapter: number; verse: number } {
  const keys = Object.keys(mapping)
  if (!keys.length) return { chapter: 1, verse: 1 }
  const first = keys[0]
  const range = mapping[first]
  const start = range.split('-')[0]
  return { chapter: parseInt(first), verse: parseInt(start) }
}

export async function searchQuran(query: string): Promise<SearchResult[]> {
  const results: SearchResult[] = []
  const q = query.trim().toLowerCase()

  const pageMatch = q.match(/^page?\s*(\d+)$/i)
  if (pageMatch) {
    const p = parseInt(pageMatch[1])
    if (p >= 1 && p <= 604) results.push({ type: 'page', pageNumber: p })
  }

  const juzMatch = q.match(/^juz?\s*(\d+)$/i)
  if (juzMatch) {
    const j = parseInt(juzMatch[1])
    if (j >= 1 && j <= 30) results.push({ type: 'juz', juzNumber: j })
  }

  const ayahMatch = q.match(/^(\d+):(\d+)$/)
  if (ayahMatch) {
    results.push({ type: 'ayah', surahNumber: parseInt(ayahMatch[1]), ayahNumber: parseInt(ayahMatch[2]) })
  }

  try {
    const res = await fetch(`${QURAN_API}/search?q=${encodeURIComponent(query)}&size=15&page=1&language=en`)
    if (res.ok) {
      const data = await res.json()
      const searchResults = (data.search?.results || []).slice(0, 10)
      for (const r of searchResults) {
        results.push({
          type: 'translation',
          surahNumber: parseInt(r.verse_key?.split(':')[0]),
          ayahNumber: parseInt(r.verse_key?.split(':')[1]),
          pageNumber: r.page_number,
          matchText: r.highlighted || r.text,
          verseKey: r.verse_key,
        } as SearchResult & { verseKey?: string })
      }
    }
  } catch { /* skip */ }

  return results
}

export async function fetchTafsir(verseKey: string): Promise<TafsirData | null> {
  try {
    const res = await fetch(`${QURAN_API}/tafsirs/169/by_ayah/${verseKey}`)
    if (!res.ok) throw new Error()
    const data = await res.json()
    const text = data.tafsir?.text?.replace(/<[^>]+>/g, '') || ''
    return { ayahKey: verseKey, text, source: 'Ibn Kathir (English)' }
  } catch {
    return null
  }
}

export function getAudioUrl(reciterIdentifier: string, surahNumber: number, ayahNumber: number): string {
  const s = String(surahNumber).padStart(3, '0')
  const a = String(ayahNumber).padStart(3, '0')
  return `https://cdn.islamic.network/quran/audio/128/${reciterIdentifier}/${s}${a}.mp3`
}

export function getJuzPageNumber(juzNumber: number): number {
  const JUZ_PAGES: Record<number, number> = {
    1: 1, 2: 22, 3: 42, 4: 62, 5: 82, 6: 102, 7: 121, 8: 142, 9: 162, 10: 182,
    11: 201, 12: 222, 13: 242, 14: 262, 15: 282, 16: 302, 17: 322, 18: 342, 19: 362, 20: 382,
    21: 402, 22: 422, 23: 442, 24: 462, 25: 482, 26: 502, 27: 522, 28: 542, 29: 562, 30: 582,
  }
  return JUZ_PAGES[juzNumber] || 1
}

export function getSurahStartPage(surahNumber: number): number {
  const SURAH_PAGES: Record<number, number> = {
    1:1, 2:2, 3:50, 4:77, 5:106, 6:128, 7:151, 8:177, 9:187, 10:208, 11:221, 12:235, 13:249, 14:255, 15:262,
    16:267, 17:282, 18:293, 19:305, 20:312, 21:322, 22:333, 23:342, 24:350, 25:359, 26:367, 27:377, 28:385,
    29:396, 30:404, 31:411, 32:415, 33:418, 34:428, 35:434, 36:440, 37:446, 38:453, 39:458, 40:467, 41:477,
    42:483, 43:489, 44:496, 45:499, 46:502, 47:507, 48:511, 49:515, 50:518, 51:520, 52:523, 53:526, 54:528,
    55:531, 56:534, 57:537, 58:542, 59:545, 60:549, 61:551, 62:553, 63:554, 64:556, 65:558, 66:560, 67:562,
    68:564, 69:566, 70:568, 71:570, 72:572, 73:574, 74:575, 75:577, 76:578, 77:580, 78:582, 79:583, 80:585,
    81:586, 82:587, 83:587, 84:589, 85:590, 86:591, 87:591, 88:592, 89:593, 90:594, 91:595, 92:595, 93:596,
    94:596, 95:597, 96:597, 97:598, 98:598, 99:599, 100:599, 101:600, 102:601, 103:601, 104:601, 105:602,
    106:602, 107:602, 108:603, 109:603, 110:603, 111:603, 112:604, 113:604, 114:604,
  }
  return SURAH_PAGES[surahNumber] || 1
}
