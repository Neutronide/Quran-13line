import { useEffect, useState } from 'react'
import { getHijriDate } from '../../api/prayer'

export function RamadanBanner() {
  const [hijriDate, setHijriDate] = useState('')

  useEffect(() => {
    getHijriDate().then(setHijriDate)
  }, [])

  return (
    <div className="bg-accent/90 text-gold px-4 py-2 flex items-center justify-between text-sm">
      <div className="flex items-center gap-2">
        <span className="text-lg">🌙</span>
        <span className="font-medium">Ramadan Mubarak</span>
      </div>
      {hijriDate && <span className="text-xs opacity-80">{hijriDate}</span>}
      <div className="text-xs">Target: 20 pages/day for Khatm</div>
    </div>
  )
}
