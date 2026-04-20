import clsx from 'clsx'
import { useSettingsStore } from '../../stores/settingsStore'
import type { NavTab } from '../../types/quran'

const TABS: Array<{ id: NavTab; label: string; arabicLabel: string; icon: string }> = [
  { id: 'read', label: 'Read', arabicLabel: 'قراءة', icon: '📖' },
  { id: 'search', label: 'Search', arabicLabel: 'بحث', icon: '🔍' },
  { id: 'bookmarks', label: 'Saved', arabicLabel: 'محفوظ', icon: '🔖' },
  { id: 'hifz', label: 'Hifz', arabicLabel: 'حفظ', icon: '🧠' },
  { id: 'settings', label: 'Settings', arabicLabel: 'إعدادات', icon: '⚙️' },
]

export function BottomNav() {
  const { activeTab, setActiveTab } = useSettingsStore()

  return (
    <nav className="flex items-stretch border-t border-theme bg-primary safe-bottom">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          onClick={() => setActiveTab(tab.id)}
          className={clsx(
            'flex-1 flex flex-col items-center justify-center py-2 gap-0.5 transition-all duration-200',
            activeTab === tab.id
              ? 'text-gold'
              : 'text-sub hover:text-main'
          )}
          aria-label={tab.label}
          aria-pressed={activeTab === tab.id}
        >
          <span className="text-xl leading-none">{tab.icon}</span>
          <span className="text-[10px] font-medium">{tab.label}</span>
        </button>
      ))}
    </nav>
  )
}
