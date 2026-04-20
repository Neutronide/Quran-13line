import { useState, useEffect } from 'react'
import { getAllHifzPages, updateHifzPage, getStreakData, updateStreak } from '../../db'
import { useQuranStore } from '../../stores/quranStore'
import { useSettingsStore } from '../../stores/settingsStore'
import type { HifzPage, StreakData } from '../../types/user'
import { MushafPage } from '../mushaf/MushafPage'
import clsx from 'clsx'

type HifzTab = 'map' | 'practice' | 'goals'

export function HifzView() {
  const [tab, setTab] = useState<HifzTab>('map')
  const [hifzPages, setHifzPages] = useState<HifzPage[]>([])
  const [streak, setStreak] = useState<StreakData | null>(null)
  const [practiceMode, setPracticeMode] = useState(false)
  const [practicePage, setPracticePage] = useState(1)
  const [revealedAyahs, setRevealedAyahs] = useState<Set<string>>(new Set())
  const { settings, updateSetting } = useSettingsStore()
  const { currentPage, setPage } = useQuranStore()
  const setSettingsTab = useSettingsStore((s) => s.setActiveTab)

  useEffect(() => {
    getAllHifzPages().then(setHifzPages)
    getStreakData().then(setStreak)
  }, [])

  const getPageStatus = (pageNum: number): HifzPage['status'] => {
    return hifzPages.find((p) => p.pageNumber === pageNum)?.status || 'not_started'
  }

  const setPageStatus = async (pageNum: number, status: HifzPage['status']) => {
    const existing = hifzPages.find((p) => p.pageNumber === pageNum)
    const updated: HifzPage = existing
      ? { ...existing, status, lastReviewed: Date.now() }
      : { pageNumber: pageNum, status, correctStreak: 0, totalAttempts: 0, correctAttempts: 0, lastReviewed: Date.now() }
    await updateHifzPage(updated)
    setHifzPages((prev) => {
      const idx = prev.findIndex((p) => p.pageNumber === pageNum)
      if (idx >= 0) { const n = [...prev]; n[idx] = updated; return n }
      return [...prev, updated]
    })
  }

  const statusColors: Record<HifzPage['status'], string> = {
    not_started: 'bg-secondary border border-theme',
    in_progress: 'bg-amber-400/30 border border-amber-400/50',
    memorised: 'bg-emerald-500/30 border border-emerald-500/50',
  }

  const stats = {
    notStarted: 604 - hifzPages.length + hifzPages.filter((p) => p.status === 'not_started').length,
    inProgress: hifzPages.filter((p) => p.status === 'in_progress').length,
    memorised: hifzPages.filter((p) => p.status === 'memorised').length,
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-theme">
        <h2 className="text-main font-semibold mb-2">Hifz Tracker</h2>
        <div className="grid grid-cols-3 gap-2">
          <StatCard label="Memorised" value={stats.memorised} color="#10b981" />
          <StatCard label="In Progress" value={stats.inProgress} color="#f59e0b" />
          <StatCard label="Streak" value={streak?.currentStreak || 0} suffix="days" color="#c9a84c" />
        </div>
        <div className="flex gap-2 mt-3">
          {(['map', 'practice', 'goals'] as HifzTab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={clsx(
                'flex-1 py-1.5 rounded-lg text-xs font-medium transition-colors capitalize',
                tab === t ? 'bg-accent text-gold' : 'bg-secondary text-sub hover:text-main'
              )}
            >
              {t === 'map' ? 'Progress Map' : t === 'practice' ? 'Self-Test' : 'Daily Goals'}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {tab === 'map' && (
          <div className="p-4">
            <p className="text-sub text-xs mb-3">Tap a page to update its status</p>
            <div className="grid grid-cols-10 gap-1">
              {Array.from({ length: 604 }, (_, i) => i + 1).map((page) => {
                const status = getPageStatus(page)
                return (
                  <button
                    key={page}
                    onClick={() => {
                      const next: Record<HifzPage['status'], HifzPage['status']> = {
                        not_started: 'in_progress',
                        in_progress: 'memorised',
                        memorised: 'not_started',
                      }
                      setPageStatus(page, next[status])
                    }}
                    className={clsx('w-full aspect-square rounded text-[9px] flex items-center justify-center transition-all', statusColors[status])}
                    title={`Page ${page}: ${status}`}
                  >
                    <span className="text-sub">{page}</span>
                  </button>
                )
              })}
            </div>
            <div className="flex gap-3 mt-4 justify-center">
              <LegendItem color="bg-secondary border border-theme" label="Not Started" />
              <LegendItem color="bg-amber-400/30 border border-amber-400/50" label="In Progress" />
              <LegendItem color="bg-emerald-500/30 border border-emerald-500/50" label="Memorised" />
            </div>
          </div>
        )}

        {tab === 'practice' && (
          <div className="flex flex-col h-full">
            {!practiceMode ? (
              <div className="p-6 text-center">
                <span className="text-5xl block mb-4">🧠</span>
                <h3 className="text-main font-semibold mb-2">Self-Test Mode</h3>
                <p className="text-sub text-sm mb-4">
                  Shows first 2 words of each ayah. Recall the rest, then tap to reveal.
                </p>
                <div className="mb-4">
                  <label className="text-sub text-xs block mb-1">Practice page</label>
                  <input
                    type="number"
                    min={1}
                    max={604}
                    value={practicePage}
                    onChange={(e) => setPracticePage(parseInt(e.target.value) || 1)}
                    className="bg-secondary text-main rounded-lg px-3 py-1.5 text-sm border border-theme w-24 text-center"
                  />
                </div>
                <button
                  onClick={() => setPracticeMode(true)}
                  className="bg-accent text-gold px-8 py-2.5 rounded-xl font-medium"
                >
                  Start Practice
                </button>
              </div>
            ) : (
              <div className="flex flex-col h-full">
                <div className="flex items-center justify-between px-4 py-2 border-b border-theme">
                  <button onClick={() => setPracticeMode(false)} className="text-sub hover:text-main text-sm">← Exit</button>
                  <span className="text-main font-medium">Page {practicePage}</span>
                  <button
                    onClick={() => setRevealedAyahs(new Set())}
                    className="text-sub hover:text-gold text-sm"
                  >
                    Reset
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto">
                  <MushafPage
                    pageNumber={practicePage}
                    className="h-full"
                    hifzMode
                    revealedAyahs={revealedAyahs}
                  />
                </div>
                <div className="px-4 py-3 border-t border-theme">
                  <button
                    onClick={() => setRevealedAyahs(new Set(['all']))}
                    className="w-full bg-secondary text-main py-2 rounded-xl text-sm border border-theme hover:border-gold/50 transition-colors"
                  >
                    Reveal All
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'goals' && (
          <div className="p-6 space-y-6">
            <div className="bg-secondary rounded-2xl p-4">
              <h3 className="text-main font-semibold mb-3">Daily Goal</h3>
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <label className="text-sub text-xs block mb-1">Pages per day</label>
                  <input
                    type="range"
                    min={1}
                    max={20}
                    value={settings.dailyGoalPages}
                    onChange={(e) => updateSetting('dailyGoalPages', parseInt(e.target.value))}
                    className="w-full"
                  />
                  <div className="flex justify-between text-sub text-xs mt-1">
                    <span>1</span>
                    <span className="text-gold font-bold">{settings.dailyGoalPages} pages</span>
                    <span>20</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-secondary rounded-2xl p-4">
              <h3 className="text-main font-semibold mb-1">Reading Streak</h3>
              <div className="flex items-center gap-4 mt-3">
                <div className="text-center">
                  <div className="text-3xl font-bold text-gold">{streak?.currentStreak || 0}</div>
                  <div className="text-sub text-xs">Current</div>
                </div>
                <div className="flex-1 h-px bg-theme" />
                <div className="text-center">
                  <div className="text-3xl font-bold text-main">{streak?.longestStreak || 0}</div>
                  <div className="text-sub text-xs">Best</div>
                </div>
              </div>
            </div>

            <div className="bg-secondary rounded-2xl p-4">
              <h3 className="text-main font-semibold mb-2">Spaced Repetition</h3>
              <p className="text-sub text-sm">
                Enable browser notifications to receive review reminders at optimal intervals (1, 3, 7 days).
              </p>
              <button
                onClick={() => Notification.requestPermission()}
                className="mt-3 bg-accent text-gold px-4 py-2 rounded-xl text-sm font-medium"
              >
                Enable Reminders
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function StatCard({ label, value, color, suffix }: { label: string; value: number; color: string; suffix?: string }) {
  return (
    <div className="bg-secondary rounded-xl p-3 text-center">
      <div className="text-2xl font-bold" style={{ color }}>{value}</div>
      {suffix && <div className="text-sub text-[10px]">{suffix}</div>}
      <div className="text-sub text-xs mt-0.5">{label}</div>
    </div>
  )
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className={clsx('w-3 h-3 rounded', color)} />
      <span className="text-sub text-xs">{label}</span>
    </div>
  )
}
