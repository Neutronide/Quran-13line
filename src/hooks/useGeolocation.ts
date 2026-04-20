import { useState, useEffect, useCallback } from 'react'

interface GeoState {
  latitude: number | null
  longitude: number | null
  error: string | null
  loading: boolean
}

export function useGeolocation() {
  const [state, setState] = useState<GeoState>({ latitude: null, longitude: null, error: null, loading: false })

  const request = useCallback(() => {
    if (!navigator.geolocation) {
      setState((s) => ({ ...s, error: 'Geolocation not supported' }))
      return
    }
    setState((s) => ({ ...s, loading: true, error: null }))
    navigator.geolocation.getCurrentPosition(
      (pos) => setState({ latitude: pos.coords.latitude, longitude: pos.coords.longitude, error: null, loading: false }),
      (err) => setState((s) => ({ ...s, error: err.message, loading: false })),
      { timeout: 10000, maximumAge: 300000 }
    )
  }, [])

  return { ...state, request }
}

export function useDeviceOrientation() {
  const [alpha, setAlpha] = useState<number | null>(null)

  const requestPermission = useCallback(async () => {
    type DeviceOrientationEvt = typeof DeviceOrientationEvent & {
      requestPermission?: () => Promise<'granted' | 'denied'>
    }
    const DOE = DeviceOrientationEvent as DeviceOrientationEvt
    if (typeof DOE.requestPermission === 'function') {
      const permission = await DOE.requestPermission()
      if (permission !== 'granted') return
    }
    window.addEventListener('deviceorientationabsolute', handler as EventListener)
    window.addEventListener('deviceorientation', handler as EventListener)
  }, [])

  const handler = (e: DeviceOrientationEvent) => {
    setAlpha(e.alpha)
  }

  useEffect(() => {
    return () => {
      window.removeEventListener('deviceorientationabsolute', handler as EventListener)
      window.removeEventListener('deviceorientation', handler as EventListener)
    }
  }, [])

  return { alpha, requestPermission }
}
