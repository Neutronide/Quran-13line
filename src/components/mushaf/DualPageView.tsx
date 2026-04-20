import { MushafPage } from './MushafPage'
import clsx from 'clsx'

interface DualPageViewProps {
  currentPage: number
  className?: string
}

export function DualPageView({ currentPage, className }: DualPageViewProps) {
  // In a mushaf, right page is odd (smaller number), left is even
  // When displaying dual pages, current page and the next
  const rightPage = currentPage % 2 === 1 ? currentPage : currentPage - 1
  const leftPage = rightPage + 1

  return (
    <div className={clsx('flex gap-1 h-full', className)}>
      {/* Right page (odd - comes first in RTL mushaf) */}
      <MushafPage
        pageNumber={rightPage}
        className="flex-1 min-w-0"
      />
      {/* Spine */}
      <div className="w-px bg-gold/20 self-stretch" />
      {/* Left page (even) */}
      {leftPage <= 604 && (
        <MushafPage
          pageNumber={leftPage}
          className="flex-1 min-w-0"
        />
      )}
    </div>
  )
}
