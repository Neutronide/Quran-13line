import { useState } from 'react'
import { useQuranStore } from '../../stores/quranStore'

interface PageSliderProps {
  onClose: () => void
}

export function PageSlider({ onClose }: PageSliderProps) {
  const { currentPage, setPage } = useQuranStore()
  const [preview, setPreview] = useState(currentPage)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPreview(parseInt(e.target.value))
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-primary border-t border-theme shadow-2xl safe-bottom p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-main font-semibold text-sm">Go to Page</h3>
        <div className="flex items-center gap-2">
          <span className="text-gold font-bold text-lg">{preview}</span>
          <span className="text-sub text-sm">/ 604</span>
        </div>
        <button onClick={onClose} className="text-sub hover:text-main p-1 text-xl">×</button>
      </div>
      <input
        type="range"
        min={1}
        max={604}
        value={preview}
        onChange={handleChange}
        onMouseUp={() => { setPage(preview); onClose() }}
        onTouchEnd={() => { setPage(preview); onClose() }}
        className="w-full h-2 rounded-full appearance-none cursor-pointer"
        style={{
          background: `linear-gradient(to right, var(--gold) 0%, var(--gold) ${((preview - 1) / 603) * 100}%, var(--border) ${((preview - 1) / 603) * 100}%, var(--border) 100%)`
        }}
      />
      <div className="flex justify-between mt-1">
        <span className="text-sub text-xs">1</span>
        <span className="text-sub text-xs">جزء 15</span>
        <span className="text-sub text-xs">604</span>
      </div>
    </div>
  )
}
