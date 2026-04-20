import { create } from 'zustand'
import { getAudioUrl } from '../api/quran'

interface AudioStore {
  isPlaying: boolean
  currentAyahKey: string | null
  reciterIdentifier: string
  speed: number
  loopStart: string | null
  loopEnd: string | null
  isLooping: boolean
  continuousPlay: boolean
  volume: number
  audioElement: HTMLAudioElement | null

  play: (ayahKey: string, reciter: string) => void
  pause: () => void
  resume: () => void
  stop: () => void
  setReciter: (reciter: string) => void
  setSpeed: (speed: number) => void
  setLoopStart: (key: string | null) => void
  setLoopEnd: (key: string | null) => void
  setLooping: (loop: boolean) => void
  setContinuous: (cont: boolean) => void
  setVolume: (vol: number) => void
  playNext: (currentPage: number) => void
}

let audio: HTMLAudioElement | null = null

function getOrCreateAudio(): HTMLAudioElement {
  if (!audio) {
    audio = new Audio()
    audio.preload = 'auto'
  }
  return audio
}

export const useAudioStore = create<AudioStore>((set, get) => ({
  isPlaying: false,
  currentAyahKey: null,
  reciterIdentifier: 'ar.alafasy',
  speed: 1,
  loopStart: null,
  loopEnd: null,
  isLooping: false,
  continuousPlay: false,
  volume: 1,
  audioElement: null,

  play: (ayahKey, reciter) => {
    const [surah, ayah] = ayahKey.split(':').map(Number)
    const url = getAudioUrl(reciter, surah, ayah)
    const el = getOrCreateAudio()
    el.src = url
    el.playbackRate = get().speed
    el.volume = get().volume
    el.play().catch(() => {})

    el.onended = () => {
      const { isLooping, loopStart, loopEnd, continuousPlay, reciterIdentifier } = get()
      if (isLooping && loopStart && loopEnd) {
        const [ls, la] = loopStart.split(':').map(Number)
        const [le, lb] = loopEnd.split(':').map(Number)
        const [cs, ca] = ayahKey.split(':').map(Number)
        const isAtEnd = cs === le && ca === lb
        if (isAtEnd) {
          get().play(loopStart, reciterIdentifier)
          return
        }
      }
      if (continuousPlay) {
        get().playNext(surah)
      } else {
        set({ isPlaying: false })
      }
    }

    set({ isPlaying: true, currentAyahKey: ayahKey, reciterIdentifier: reciter, audioElement: el })
  },

  pause: () => {
    audio?.pause()
    set({ isPlaying: false })
  },

  resume: () => {
    audio?.play().catch(() => {})
    set({ isPlaying: true })
  },

  stop: () => {
    if (audio) {
      audio.pause()
      audio.src = ''
    }
    set({ isPlaying: false, currentAyahKey: null })
  },

  setReciter: (reciter) => set({ reciterIdentifier: reciter }),

  setSpeed: (speed) => {
    if (audio) audio.playbackRate = speed
    set({ speed })
  },

  setLoopStart: (key) => set({ loopStart: key }),
  setLoopEnd: (key) => set({ loopEnd: key }),
  setLooping: (loop) => set({ isLooping: loop }),
  setContinuous: (cont) => set({ continuousPlay: cont }),

  setVolume: (vol) => {
    if (audio) audio.volume = vol
    set({ volume: vol })
  },

  playNext: (currentSurah) => {
    const key = get().currentAyahKey
    if (!key) return
    const [surah, ayah] = key.split(':').map(Number)
    const nextAyah = ayah + 1
    // Simple next ayah — a real impl would check surah boundaries
    const nextKey = `${surah}:${nextAyah}`
    get().play(nextKey, get().reciterIdentifier)
  },
}))
