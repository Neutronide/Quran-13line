import Dexie, { type Table } from 'dexie'
import type { Bookmark, AyahNote, HifzPage, HifzSession, StreakData } from '../types/user'
import type { UserSettings } from '../types/quran'

export class QuranDatabase extends Dexie {
  bookmarks!: Table<Bookmark, number>
  notes!: Table<AyahNote, number>
  hifzPages!: Table<HifzPage, number>
  hifzSessions!: Table<HifzSession, number>
  settings!: Table<{ key: string; value: unknown }, string>

  constructor() {
    super('QuranPWA')
    this.version(1).stores({
      bookmarks: '++id, ayahKey, surahNumber, pageNumber, category, createdAt',
      notes: '++id, ayahKey, surahNumber, pageNumber, updatedAt',
      hifzPages: 'pageNumber, status, nextReview',
      hifzSessions: '++id, date',
      settings: 'key',
    })
  }
}

export const db = new QuranDatabase()

// Settings helpers
export async function getSetting<K extends keyof UserSettings>(key: K): Promise<UserSettings[K] | undefined> {
  const row = await db.settings.get(key)
  return row?.value as UserSettings[K] | undefined
}

export async function setSetting<K extends keyof UserSettings>(key: K, value: UserSettings[K]): Promise<void> {
  await db.settings.put({ key, value })
}

export async function getAllSettings(): Promise<Partial<UserSettings>> {
  const rows = await db.settings.toArray()
  const result: Partial<UserSettings> = {}
  for (const row of rows) {
    (result as Record<string, unknown>)[row.key] = row.value
  }
  return result
}

// Bookmark helpers
export async function addBookmark(bookmark: Omit<Bookmark, 'id'>): Promise<number> {
  return db.bookmarks.add(bookmark)
}

export async function removeBookmark(ayahKey: string): Promise<void> {
  await db.bookmarks.where('ayahKey').equals(ayahKey).delete()
}

export async function getBookmark(ayahKey: string): Promise<Bookmark | undefined> {
  return db.bookmarks.where('ayahKey').equals(ayahKey).first()
}

export async function getAllBookmarks(): Promise<Bookmark[]> {
  return db.bookmarks.orderBy('createdAt').reverse().toArray()
}

// Note helpers
export async function saveNote(note: Omit<AyahNote, 'id'>): Promise<void> {
  const existing = await db.notes.where('ayahKey').equals(note.ayahKey).first()
  if (existing?.id) {
    await db.notes.update(existing.id, { text: note.text, updatedAt: Date.now() })
  } else {
    await db.notes.add(note)
  }
}

export async function getNote(ayahKey: string): Promise<AyahNote | undefined> {
  return db.notes.where('ayahKey').equals(ayahKey).first()
}

export async function getAllNotes(): Promise<AyahNote[]> {
  return db.notes.orderBy('updatedAt').reverse().toArray()
}

// Hifz helpers
export async function getHifzPage(pageNumber: number): Promise<HifzPage | undefined> {
  return db.hifzPages.get(pageNumber)
}

export async function updateHifzPage(page: HifzPage): Promise<void> {
  await db.hifzPages.put(page)
}

export async function getAllHifzPages(): Promise<HifzPage[]> {
  return db.hifzPages.toArray()
}

export async function getStreakData(): Promise<StreakData> {
  const row = await db.settings.get('streakData')
  return (row?.value as StreakData) || {
    currentStreak: 0,
    longestStreak: 0,
    lastDate: '',
    pagesReadToday: 0,
  }
}

export async function updateStreak(): Promise<StreakData> {
  const today = new Date().toDateString()
  const streak = await getStreakData()
  const yesterday = new Date(Date.now() - 86400000).toDateString()

  if (streak.lastDate === today) {
    streak.pagesReadToday += 1
  } else if (streak.lastDate === yesterday) {
    streak.currentStreak += 1
    streak.longestStreak = Math.max(streak.longestStreak, streak.currentStreak)
    streak.lastDate = today
    streak.pagesReadToday = 1
  } else {
    streak.currentStreak = 1
    streak.lastDate = today
    streak.pagesReadToday = 1
  }

  await db.settings.put({ key: 'streakData', value: streak })
  return streak
}
