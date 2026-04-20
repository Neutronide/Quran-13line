import { useState } from 'react'
import { useAudioStore } from '../../stores/audioStore'
import { useSettingsStore } from '../../stores/settingsStore'
import { RECITERS } from '../../types/quran'
import { getAudioUrl } from '../../api/quran'
import clsx from 'clsx'

export function AudioPlayer() {
  const {
    isPlaying, currentAyahKey, reciterIdentifier, speed,
    loopStart, loopEnd, isLooping, continuousPlay,
    play, pause, resume, stop, setSpeed, setLoopStart, setLoopEnd, setLooping, setContinuous,
  } = useAudioStore()
  const { settings, updateSetting } = useSettingsStore()
  const [showReciter, setShowReciter] = useState(false)
  const [expanded, setExpanded] = useState(false)

  if (!currentAyahKey && !isPlaying) return null

  const [surah, ayah] = (currentAyahKey || '1:1').split(':').map(Number)
  const reciter = RECITERS.find((r) => r.identifier === reciterIdentifier) || RECITERS[0]

  const handlePrev = () => {
    if (!currentAyahKey) return
    const a = parseInt(currentAyahKey.split(':')[1])
    if (a > 1) play(`${surah}:${a - 1}`, reciterIdentifier)
  }

  const handleNext = () => {
    if (!currentAyahKey) return
    play(`${surah}:${ayah + 1}`, reciterIdentifier)
  }

  const handleSpeedChange = () => {
    const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2]
    const idx = speeds.indexOf(speed)
    setSpeed(speeds[(idx + 1) % speeds.length])
  }

  return (
    <div className="fixed bottom-16 md:bottom-4 left-0 right-0 mx-4 md:mx-auto md:max-w-md z-30">
      <div className="bg-primary border border-theme rounded-2xl shadow-2xl overflow-hidden">
        {/* Mini bar */}
        <div className="flex items-center gap-3 px-4 py-2.5">
          <div className="flex-1 min-w-0">
            <div className="text-xs text-sub">Now playing</div>
            <div className="text-main text-sm font-medium truncate">
              Ayah {currentAyahKey} · {reciter.name}
            </div>
          </div>

          <button onClick={handlePrev} className="text-sub hover:text-main p-1">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z"/>
            </svg>
          </button>

          <button
            onClick={isPlaying ? pause : resume}
            className="w-9 h-9 rounded-full bg-accent flex items-center justify-center text-gold hover:opacity-90 transition-opacity"
          >
            {isPlaying ? (
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
            ) : (
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
            )}
          </button>

          <button onClick={handleNext} className="text-sub hover:text-main p-1">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M6 18l8.5-6L6 6v12zm2-8.14L11.03 12 8 14.14V9.86zM16 6h2v12h-2z"/>
            </svg>
          </button>

          <button onClick={() => setExpanded(!expanded)} className="text-sub hover:text-main p-1">
            <svg className={clsx('w-4 h-4 transition-transform', expanded && 'rotate-180')} fill="currentColor" viewBox="0 0 24 24">
              <path d="M7 10l5 5 5-5z"/>
            </svg>
          </button>

          <button onClick={stop} className="text-sub hover:text-main p-1">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6 6h12v12H6z"/></svg>
          </button>
        </div>

        {/* Expanded controls */}
        {expanded && (
          <div className="border-t border-theme px-4 py-3 space-y-3">
            <div className="flex items-center justify-between">
              <button
                onClick={handleSpeedChange}
                className="text-xs px-2 py-1 rounded border border-theme text-sub hover:border-gold/50 hover:text-gold transition-colors"
              >
                {speed}×
              </button>

              <button
                onClick={() => setContinuous(!continuousPlay)}
                className={clsx(
                  'text-xs px-2 py-1 rounded border transition-colors',
                  continuousPlay ? 'border-gold/50 text-gold bg-gold/10' : 'border-theme text-sub'
                )}
              >
                Auto-play
              </button>

              <button
                onClick={() => {
                  if (!isLooping) {
                    setLoopStart(currentAyahKey)
                    setLoopEnd(currentAyahKey)
                    setLooping(true)
                  } else {
                    setLooping(false)
                    setLoopStart(null)
                    setLoopEnd(null)
                  }
                }}
                className={clsx(
                  'text-xs px-2 py-1 rounded border transition-colors',
                  isLooping ? 'border-gold/50 text-gold bg-gold/10' : 'border-theme text-sub'
                )}
              >
                {isLooping ? `Loop: ${loopStart} → ${loopEnd}` : 'A–B Loop'}
              </button>

              <button
                onClick={() => setShowReciter(!showReciter)}
                className="text-xs px-2 py-1 rounded border border-theme text-sub hover:border-gold/50 hover:text-gold transition-colors"
              >
                Reciter
              </button>
            </div>

            {showReciter && (
              <div className="grid grid-cols-2 gap-1.5 mt-2">
                {RECITERS.map((r) => (
                  <button
                    key={r.identifier}
                    onClick={() => {
                      updateSetting('selectedReciter', r.identifier)
                      if (currentAyahKey && isPlaying) {
                        play(currentAyahKey, r.identifier)
                      }
                      setShowReciter(false)
                    }}
                    className={clsx(
                      'text-xs p-2 rounded-lg border transition-colors text-left',
                      reciterIdentifier === r.identifier
                        ? 'border-gold/50 bg-gold/10 text-gold'
                        : 'border-theme text-sub hover:border-gold/30'
                    )}
                  >
                    <div className="font-medium text-main text-[11px]">{r.name}</div>
                    <div className="font-quran text-[11px] text-sub">{r.arabicName}</div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
