import { useState, useEffect } from 'react'
import { useGeolocation } from '../../hooks/useGeolocation'
import { fetchPrayerTimes, PRAYER_METHODS } from '../../api/prayer'
import { useSettingsStore } from '../../stores/settingsStore'
import type { PrayerTime } from '../../types/user'
import clsx from 'clsx'

const PRAYER_ICONS: Record<string, string> = {
  fajr: '🌙',
  sunrise: '🌅',
  dhuhr: '☀️',
  asr: '🌤️',
  maghrib: '🌇',
  isha: '🌃',
}

const PRAYER_NAMES: Record<string, { en: string; ar: string }> = {
  fajr: { en: 'Fajr', ar: 'الفجر' },
  sunrise: { en: 'Sunrise', ar: 'الشروق' },
  dhuhr: { en: 'Dhuhr', ar: 'الظهر' },
  asr: { en: 'Asr', ar: 'العصر' },
  maghrib: { en: 'Maghrib', ar: 'المغرب' },
  isha: { en: 'Isha', ar: 'العشاء' },
}

function getNextPrayer(times: PrayerTime): { name: string; time: string; minutesLeft: number } | null {
  const now = new Date()
  const prayers = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const
  for (const prayer of prayers) {
    const [h, m] = times[prayer].split(':').map(Number)
    const prayerTime = new Date()
    prayerTime.setHours(h, m, 0, 0)
    const diff = Math.floor((prayerTime.getTime() - now.getTime()) / 60000)
    if (diff > 0) return { name: prayer, time: times[prayer], minutesLeft: diff }
  }
  // Next day's Fajr
  const [h, m] = times.fajr.split(':').map(Number)
  const fajrNext = new Date()
  fajrNext.setDate(fajrNext.getDate() + 1)
  fajrNext.setHours(h, m, 0, 0)
  const diff = Math.floor((fajrNext.getTime() - now.getTime()) / 60000)
  return { name: 'fajr', time: times.fajr, minutesLeft: diff }
}

export function PrayerTimes() {
  const { latitude, longitude, error, loading, request } = useGeolocation()
  const { settings } = useSettingsStore()
  const [prayerTimes, setPrayerTimes] = useState<PrayerTime | null>(null)
  const [fetching, setFetching] = useState(false)
  const [fetchError, setFetchError] = useState('')
  const [nextPrayer, setNextPrayer] = useState<ReturnType<typeof getNextPrayer>>(null)

  useEffect(() => {
    if (!latitude || !longitude) return
    setFetching(true)
    fetchPrayerTimes(latitude, longitude, settings.prayerCalculationMethod)
      .then((times) => {
        setPrayerTimes(times)
        setNextPrayer(getNextPrayer(times))
      })
      .catch(() => setFetchError('Failed to fetch prayer times'))
      .finally(() => setFetching(false))
  }, [latitude, longitude, settings.prayerCalculationMethod])

  useEffect(() => {
    if (!prayerTimes) return
    const interval = setInterval(() => setNextPrayer(getNextPrayer(prayerTimes)), 60000)
    return () => clearInterval(interval)
  }, [prayerTimes])

  return (
    <div className="p-4 space-y-4">
      <div className="text-center">
        <h3 className="text-main font-semibold text-lg mb-1">Prayer Times</h3>
        {nextPrayer && (
          <div className="bg-accent/20 rounded-2xl p-3 mt-2">
            <p className="text-sub text-xs">Next prayer</p>
            <div className="flex items-center justify-center gap-2 mt-1">
              <span className="text-2xl">{PRAYER_ICONS[nextPrayer.name]}</span>
              <div>
                <div className="text-main font-bold">{PRAYER_NAMES[nextPrayer.name]?.en}</div>
                <div className="text-gold text-sm">{nextPrayer.time}</div>
              </div>
            </div>
            <div className="text-sub text-xs mt-1">
              {nextPrayer.minutesLeft > 60
                ? `${Math.floor(nextPrayer.minutesLeft / 60)}h ${nextPrayer.minutesLeft % 60}m`
                : `${nextPrayer.minutesLeft}m`} away
            </div>
          </div>
        )}
      </div>

      {!latitude ? (
        <div className="text-center py-4">
          {error && <p className="text-red-400 text-sm mb-2">{error}</p>}
          <button
            onClick={request}
            disabled={loading}
            className="bg-accent text-gold px-6 py-2.5 rounded-xl font-medium disabled:opacity-50"
          >
            {loading ? 'Getting location...' : 'Get Location'}
          </button>
        </div>
      ) : fetching ? (
        <div className="flex justify-center py-8">
          <div className="w-6 h-6 rounded-full border-2 border-gold border-t-transparent animate-spin" />
        </div>
      ) : fetchError ? (
        <p className="text-center text-red-400 text-sm py-4">{fetchError}</p>
      ) : prayerTimes ? (
        <div className="space-y-2">
          {Object.entries(PRAYER_NAMES).map(([key, names]) => {
            const time = prayerTimes[key as keyof PrayerTime]
            if (!time) return null
            const isNext = nextPrayer?.name === key
            return (
              <div
                key={key}
                className={clsx(
                  'flex items-center justify-between p-3 rounded-xl transition-colors',
                  isNext ? 'bg-accent/20 border border-accent/40' : 'bg-secondary'
                )}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{PRAYER_ICONS[key]}</span>
                  <div>
                    <div className={clsx('font-medium text-sm', isNext ? 'text-gold' : 'text-main')}>{names.en}</div>
                    <div className="font-quran text-sub text-xs">{names.ar}</div>
                  </div>
                </div>
                <div className={clsx('font-bold', isNext ? 'text-gold' : 'text-main')}>{time}</div>
              </div>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}
