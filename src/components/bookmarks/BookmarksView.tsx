import { useEffect } from 'react'
import { useBookmarkStore } from '../../stores/bookmarkStore'
import { useQuranStore } from '../../stores/quranStore'
import { useSettingsStore } from '../../stores/settingsStore'
import { BOOKMARK_CATEGORIES } from '../../types/user'
import clsx from 'clsx'

export function BookmarksView() {
  const { bookmarks, notes, load, loaded, exportAsJSON } = useBookmarkStore()
  const { setPage } = useQuranStore()
  const { setActiveTab } = useSettingsStore()

  useEffect(() => {
    if (!loaded) load()
  }, [loaded, load])

  const handleJump = (pageNumber: number) => {
    setPage(pageNumber)
    setActiveTab('read')
  }

  if (!loaded) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="w-6 h-6 rounded-full border-2 border-gold border-t-transparent animate-spin" />
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-theme">
        <h2 className="text-main font-semibold">Bookmarks & Notes</h2>
        {bookmarks.length > 0 && (
          <button onClick={exportAsJSON} className="text-sub hover:text-gold text-sm transition-colors">
            Export
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        {bookmarks.length === 0 && notes.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-4 p-6">
            <span className="text-5xl">🔖</span>
            <div className="text-center">
              <h3 className="text-main font-semibold mb-1">No bookmarks yet</h3>
              <p className="text-sub text-sm">Long-press any ayah while reading to bookmark it</p>
            </div>
          </div>
        ) : (
          <div>
            {bookmarks.length > 0 && (
              <div>
                <div className="px-4 py-2 bg-secondary">
                  <h3 className="text-sub text-xs font-semibold uppercase tracking-wide">Bookmarks ({bookmarks.length})</h3>
                </div>
                <div className="divide-y divide-theme">
                  {bookmarks.map((b) => {
                    const category = BOOKMARK_CATEGORIES.find((c) => c.id === b.category)
                    return (
                      <button
                        key={b.ayahKey}
                        onClick={() => handleJump(b.pageNumber)}
                        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-secondary transition-colors text-left"
                      >
                        <div
                          className="w-2 h-10 rounded-full flex-shrink-0"
                          style={{ backgroundColor: category?.color || '#888' }}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-main font-medium text-sm">{b.surahName}</span>
                            <span className="text-sub text-xs">· {b.ayahKey}</span>
                          </div>
                          {b.textSnippet && (
                            <p className="font-quran text-sub text-sm mt-0.5 truncate" dir="rtl">{b.textSnippet}</p>
                          )}
                          <div className="flex items-center gap-2 mt-0.5">
                            <span
                              className="text-[10px] px-1.5 py-0.5 rounded-full"
                              style={{ background: category?.color + '20', color: category?.color }}
                            >
                              {category?.label}
                            </span>
                            <span className="text-sub text-[10px]">Page {b.pageNumber}</span>
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {notes.length > 0 && (
              <div>
                <div className="px-4 py-2 bg-secondary">
                  <h3 className="text-sub text-xs font-semibold uppercase tracking-wide">Notes ({notes.length})</h3>
                </div>
                <div className="divide-y divide-theme">
                  {notes.map((n) => (
                    <button
                      key={n.ayahKey}
                      onClick={() => handleJump(n.pageNumber)}
                      className="w-full flex items-start gap-3 px-4 py-3 hover:bg-secondary transition-colors text-left"
                    >
                      <span className="text-xl mt-0.5 flex-shrink-0">📝</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1 mb-1">
                          <span className="text-main text-sm font-medium">{n.ayahKey}</span>
                          <span className="text-sub text-xs">· Page {n.pageNumber}</span>
                        </div>
                        <p className="text-main text-sm line-clamp-2">{n.text}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
