import { create } from 'zustand'
import type { Bookmark, AyahNote, BookmarkCategory } from '../types/user'
import { addBookmark, removeBookmark, getAllBookmarks, saveNote, getNote, getAllNotes, db } from '../db'

interface BookmarkStore {
  bookmarks: Bookmark[]
  notes: AyahNote[]
  loaded: boolean
  load: () => Promise<void>
  toggleBookmark: (ayah: Omit<Bookmark, 'id' | 'createdAt'>) => Promise<void>
  isBookmarked: (ayahKey: string) => boolean
  getBookmarkForAyah: (ayahKey: string) => Bookmark | undefined
  saveAyahNote: (note: Omit<AyahNote, 'id'>) => Promise<void>
  getNoteForAyah: (ayahKey: string) => AyahNote | undefined
  exportAsJSON: () => void
}

export const useBookmarkStore = create<BookmarkStore>((set, get) => ({
  bookmarks: [],
  notes: [],
  loaded: false,

  load: async () => {
    const [bookmarks, notes] = await Promise.all([getAllBookmarks(), getAllNotes()])
    set({ bookmarks, notes, loaded: true })
  },

  toggleBookmark: async (ayah) => {
    const existing = get().bookmarks.find((b) => b.ayahKey === ayah.ayahKey)
    if (existing) {
      await removeBookmark(ayah.ayahKey)
      set((s) => ({ bookmarks: s.bookmarks.filter((b) => b.ayahKey !== ayah.ayahKey) }))
    } else {
      const id = await addBookmark({ ...ayah, createdAt: Date.now() })
      set((s) => ({ bookmarks: [{ ...ayah, id, createdAt: Date.now() }, ...s.bookmarks] }))
    }
  },

  isBookmarked: (ayahKey) => get().bookmarks.some((b) => b.ayahKey === ayahKey),

  getBookmarkForAyah: (ayahKey) => get().bookmarks.find((b) => b.ayahKey === ayahKey),

  saveAyahNote: async (note) => {
    await saveNote(note)
    const existing = get().notes.find((n) => n.ayahKey === note.ayahKey)
    if (existing) {
      set((s) => ({
        notes: s.notes.map((n) => (n.ayahKey === note.ayahKey ? { ...n, text: note.text, updatedAt: Date.now() } : n)),
      }))
    } else {
      set((s) => ({ notes: [{ ...note, updatedAt: Date.now() } as AyahNote, ...s.notes] }))
    }
  },

  getNoteForAyah: (ayahKey) => get().notes.find((n) => n.ayahKey === ayahKey),

  exportAsJSON: () => {
    const { bookmarks, notes } = get()
    const data = JSON.stringify({ bookmarks, notes }, null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'quran-bookmarks.json'
    a.click()
    URL.revokeObjectURL(url)
  },
}))
