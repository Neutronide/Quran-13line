import clsx from 'clsx'
import { useSettingsStore } from '../../stores/settingsStore'
import type { NavTab } from '../../types/quran'

const TABS: Array<{ id: NavTab; label: string; arabicLabel: string; icon: string }> = [
  { id: 'read', label: 'Read', arabicLabel: 'قراءة', icon: '📖' },
  { id: 'search', label: 'Search', arabicLabel: 'بحث', icon: '🔍' },
  { id: 'bookmarks', label: 'Bookmarks', arabicLabel: 'المحفوظات', icon: '🔖' },
  { id: 'hifz', label: 'Hifz', arabicLabel: 'الحفظ', icon: '🧠' },
  { id: 'settings', label: 'Settings', arabicLabel: 'الإعدادات', icon: '⚙️' },
]

export function Sidebar() {
  const { activeTab, setActiveTab } = useSettingsStore()

  return (
    <aside className="w-56 flex flex-col border-r border-theme bg-primary h-full">
      <div className="px-4 py-5 border-b border-theme">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
            <span className="font-quran text-sm text-gold">ق</span>
          </div>
          <div>
            <h1 className="text-main font-semibold text-sm">القرآن الكريم</h1>
            <p className="text-sub text-[10px]">13 Line Mushaf</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-2 space-y-0.5">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={clsx(
              'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 text-left',
              activeTab === tab.id
                ? 'bg-accent text-gold'
                : 'text-sub hover:bg-secondary hover:text-main'
            )}
          >
            <span className="text-base">{tab.icon}</span>
            <div>
              <div className="text-sm font-medium leading-none mb-0.5">{tab.label}</div>
              <div className="font-quran text-[11px] opacity-70">{tab.arabicLabel}</div>
            </div>
          </button>
        ))}
      </nav>

      <div className="p-3 border-t border-theme">
        <p className="text-sub text-[10px] text-center">
          بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ
        </p>
      </div>
    </aside>
  )
}
