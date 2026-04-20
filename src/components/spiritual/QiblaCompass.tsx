import { useState, useEffect } from 'react'
import { useGeolocation, useDeviceOrientation } from '../../hooks/useGeolocation'

const MECCA_LAT = 21.3891
const MECCA_LNG = 39.8579

function getQiblaAngle(lat: number, lng: number): number {
  const dLng = ((MECCA_LNG - lng) * Math.PI) / 180
  const lat1 = (lat * Math.PI) / 180
  const lat2 = (MECCA_LAT * Math.PI) / 180
  const y = Math.sin(dLng) * Math.cos(lat2)
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng)
  const bearing = (Math.atan2(y, x) * 180) / Math.PI
  return (bearing + 360) % 360
}

export function QiblaCompass() {
  const { latitude, longitude, error, loading, request } = useGeolocation()
  const { alpha, requestPermission } = useDeviceOrientation()
  const [qiblaAngle, setQiblaAngle] = useState<number | null>(null)

  useEffect(() => {
    if (latitude && longitude) {
      setQiblaAngle(getQiblaAngle(latitude, longitude))
    }
  }, [latitude, longitude])

  const compassRotation = qiblaAngle !== null && alpha !== null
    ? qiblaAngle - alpha
    : qiblaAngle || 0

  return (
    <div className="p-6 flex flex-col items-center gap-6">
      <div className="text-center">
        <h3 className="text-main font-semibold text-lg mb-1">Qibla Compass</h3>
        <p className="text-sub text-sm">Direction towards the Kaaba</p>
      </div>

      {!latitude ? (
        <div className="text-center space-y-4">
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button
            onClick={() => { request(); requestPermission() }}
            disabled={loading}
            className="bg-accent text-gold px-6 py-2.5 rounded-xl font-medium disabled:opacity-50"
          >
            {loading ? 'Getting location...' : 'Get Location'}
          </button>
        </div>
      ) : (
        <>
          <div className="relative w-56 h-56">
            {/* Compass circle */}
            <div className="absolute inset-0 rounded-full border-2 border-theme bg-secondary">
              {/* Cardinal directions */}
              {[
                { label: 'N', angle: 0, top: '4px', left: '50%', transform: 'translateX(-50%)' },
                { label: 'S', angle: 180, bottom: '4px', left: '50%', transform: 'translateX(-50%)' },
                { label: 'E', angle: 90, right: '8px', top: '50%', transform: 'translateY(-50%)' },
                { label: 'W', angle: 270, left: '8px', top: '50%', transform: 'translateY(-50%)' },
              ].map((d) => (
                <span key={d.label} className="absolute text-sub text-xs font-bold" style={d as React.CSSProperties}>
                  {d.label}
                </span>
              ))}
            </div>

            {/* Qibla needle */}
            <div
              className="absolute inset-0 flex items-center justify-center transition-transform duration-300"
              style={{ transform: `rotate(${compassRotation}deg)` }}
            >
              <div className="flex flex-col items-center" style={{ height: '100px' }}>
                <div className="w-0 h-0 border-l-[8px] border-r-[8px] border-b-[40px] border-l-transparent border-r-transparent border-b-gold" />
                <div className="w-3 h-3 rounded-full bg-gold" />
                <div className="w-0 h-0 border-l-[6px] border-r-[6px] border-t-[30px] border-l-transparent border-r-transparent border-t-sub" />
              </div>
            </div>

            {/* Kaaba icon at center */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <span className="text-2xl">🕋</span>
            </div>
          </div>

          <div className="text-center">
            {qiblaAngle !== null && (
              <>
                <div className="text-3xl font-bold text-gold">{Math.round(qiblaAngle)}°</div>
                <div className="text-sub text-sm">from North</div>
              </>
            )}
            <div className="text-sub text-xs mt-2">
              📍 {latitude?.toFixed(4)}°, {longitude?.toFixed(4)}°
            </div>
          </div>

          {alpha === null && (
            <button
              onClick={requestPermission}
              className="text-sm text-gold border border-gold/30 px-4 py-2 rounded-xl hover:bg-gold/10 transition-colors"
            >
              Enable live compass
            </button>
          )}
        </>
      )}
    </div>
  )
}
