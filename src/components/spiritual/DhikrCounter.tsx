import { useState } from 'react'
import { DHIKR_PRESETS } from '../../types/user'
import clsx from 'clsx'

export function DhikrCounter() {
  const [selected, setSelected] = useState(DHIKR_PRESETS[0])
  const [count, setCount] = useState(0)
  const [completed, setCompleted] = useState(false)

  const handleTap = () => {
    if (completed) return
    const next = count + 1
    if (next >= selected.target) {
      setCount(selected.target)
      setCompleted(true)
      setTimeout(() => {
        setCount(0)
        setCompleted(false)
      }, 2000)
    } else {
      setCount(next)
    }
  }

  const handleReset = () => {
    setCount(0)
    setCompleted(false)
  }

  const progress = count / selected.target

  return (
    <div className="p-6 flex flex-col items-center gap-6">
      <div className="text-center">
        <h3 className="text-main font-semibold text-lg mb-1">Dhikr Counter</h3>
        <p className="text-sub text-sm">Tap the circle to count</p>
      </div>

      {/* Preset selector */}
      <div className="flex flex-wrap gap-2 justify-center">
        {DHIKR_PRESETS.map((preset) => (
          <button
            key={preset.id}
            onClick={() => { setSelected(preset); setCount(0); setCompleted(false) }}
            className={clsx(
              'px-3 py-1.5 rounded-full text-xs font-medium border transition-all',
              selected.id === preset.id
                ? 'border-gold/50 bg-gold/10 text-gold'
                : 'border-theme text-sub hover:border-gold/30'
            )}
            style={selected.id === preset.id ? { borderColor: preset.color, color: preset.color } : {}}
          >
            {preset.transliteration}
          </button>
        ))}
      </div>

      {/* Counter button */}
      <button
        onClick={handleTap}
        className={clsx(
          'relative w-48 h-48 rounded-full flex flex-col items-center justify-center transition-all duration-200 active:scale-95 select-none',
          completed ? 'scale-110' : 'hover:scale-105'
        )}
        style={{
          background: `conic-gradient(${selected.color} ${progress * 360}deg, var(--bg-secondary) 0deg)`,
          boxShadow: `0 0 0 8px var(--bg-primary), 0 0 0 12px ${selected.color}33`,
        }}
      >
        <div
          className="absolute inset-2 rounded-full flex flex-col items-center justify-center"
          style={{ background: 'var(--bg-primary)' }}
        >
          {completed ? (
            <span className="text-5xl animate-bounce">✓</span>
          ) : (
            <>
              <span className="font-quran text-xl text-center leading-tight px-4 mb-2" style={{ color: selected.color }}>
                {selected.arabicText}
              </span>
              <span className="text-3xl font-bold text-main">{count}</span>
              <span className="text-sub text-xs">/ {selected.target}</span>
            </>
          )}
        </div>
      </button>

      <div className="text-center">
        <p className="text-main font-medium">{selected.transliteration}</p>
        <p className="text-sub text-sm">{selected.translation}</p>
        {completed && <p className="text-gold text-sm mt-1 animate-pulse">Completed! الحمد لله</p>}
      </div>

      <button
        onClick={handleReset}
        className="text-sub hover:text-main text-sm border border-theme px-4 py-1.5 rounded-full transition-colors"
      >
        Reset
      </button>
    </div>
  )
}
