import type { PrayerTime } from '../types/user'

export interface PrayerTimesResponse {
  fajr: string
  sunrise: string
  dhuhr: string
  asr: string
  maghrib: string
  isha: string
  date: string
}

export async function fetchPrayerTimes(
  latitude: number,
  longitude: number,
  method = 2,
  date?: Date
): Promise<PrayerTime> {
  const d = date || new Date()
  const dateStr = `${d.getDate()}-${d.getMonth() + 1}-${d.getFullYear()}`
  const url = `https://api.aladhan.com/v1/timings/${dateStr}?latitude=${latitude}&longitude=${longitude}&method=${method}`
  const res = await fetch(url)
  if (!res.ok) throw new Error('Failed to fetch prayer times')
  const data = await res.json()
  const t = data.data.timings
  return {
    fajr: t.Fajr,
    sunrise: t.Sunrise,
    dhuhr: t.Dhuhr,
    asr: t.Asr,
    maghrib: t.Maghrib,
    isha: t.Isha,
    date: dateStr,
  }
}

export async function getHijriDate(): Promise<string> {
  try {
    const today = new Date()
    const dateStr = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`
    const res = await fetch(`https://api.aladhan.com/v1/gToH/${dateStr}`)
    if (!res.ok) throw new Error()
    const data = await res.json()
    const h = data.data.hijri
    return `${h.day} ${h.month.en} ${h.year} AH`
  } catch {
    return ''
  }
}

export function isRamadan(): boolean {
  const now = new Date()
  // Approximate Ramadan check — a real app would use the Hijri calendar
  const year = now.getFullYear()
  // 2025 Ramadan: ~March 1 - March 30 (approximate)
  // 2026 Ramadan: ~February 18 - March 19 (approximate)
  const ramadanDates: Record<number, [number, number, number, number]> = {
    2025: [3, 1, 3, 30],
    2026: [2, 18, 3, 19],
    2027: [2, 8, 3, 8],
  }
  const dates = ramadanDates[year]
  if (!dates) return false
  const start = new Date(year, dates[0] - 1, dates[1])
  const end = new Date(year, dates[2] - 1, dates[3])
  return now >= start && now <= end
}

export const PRAYER_METHODS = [
  { id: 1, name: 'Muslim World League (MWL)' },
  { id: 2, name: 'Islamic Society of North America (ISNA)' },
  { id: 3, name: 'Egyptian General Authority of Survey' },
  { id: 4, name: 'Umm Al-Qura, Makkah' },
  { id: 5, name: 'University of Islamic Sciences, Karachi' },
  { id: 7, name: 'Institute of Geophysics, University of Tehran' },
  { id: 8, name: 'Gulf Region' },
  { id: 11, name: 'Majlis Ugama Islam Singapura (MUIS)' },
  { id: 12, name: 'Union Organization Islamic de France' },
  { id: 13, name: 'Diyanet İşleri Başkanlığı, Turkey' },
]
