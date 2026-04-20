import { useSettingsStore } from '../../stores/settingsStore'
import { TRANSLATIONS, type Theme, type ScriptType } from '../../types/quran'
import { PRAYER_METHODS } from '../../api/prayer'
import { QiblaCompass } from '../spiritual/QiblaCompass'
import { PrayerTimes } from '../spiritual/PrayerTimes'
import { DhikrCounter } from '../spiritual/DhikrCounter'
import { useState } from 'react'
import clsx from 'clsx'

type SettingsSection = 'appearance' | 'reading' | 'audio' | 'prayer' | 'qibla' | 'dhikr'

export function SettingsView() {
  const { settings, updateSetting } = useSettingsStore()
  const [section, setSection] = useState<SettingsSection>('appearance')

  const sections: Array<{ id: SettingsSection; label: string; icon: string }> = [
    { id: 'appearance', label: 'Appearance', icon: '🎨' },
    { id: 'reading', label: 'Reading', icon: '📖' },
    { id: 'audio', label: 'Audio', icon: '🔊' },
    { id: 'prayer', label: 'Prayer Times', icon: '🕌' },
    { id: 'qibla', label: 'Qibla', icon: '🧭' },
    { id: 'dhikr', label: 'Dhikr', icon: '📿' },
  ]

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="px-4 py-3 border-b border-theme">
        <h2 className="text-main font-semibold mb-3">Settings</h2>
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {sections.map((s) => (
            <button
              key={s.id}
              onClick={() => setSection(s.id)}
              className={clsx(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors flex-shrink-0',
                section === s.id ? 'bg-accent text-gold' : 'bg-secondary text-sub hover:text-main'
              )}
            >
              <span>{s.icon}</span>
              <span>{s.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {section === 'appearance' && (
          <div className="p-4 space-y-6">
            <SettingSection title="Theme">
              <div className="grid grid-cols-3 gap-2">
                {([
                  { id: 'day', label: 'Day', bg: '#ffffff', text: '#1a1a1a' },
                  { id: 'sepia', label: 'Sepia', bg: '#f4ede4', text: '#3d2b1f' },
                  { id: 'night', label: 'Night', bg: '#0a0e0c', text: '#d4d4d4' },
                ] as const).map((t) => (
                  <button
                    key={t.id}
                    onClick={() => updateSetting('theme', t.id)}
                    className={clsx(
                      'py-3 rounded-xl border-2 transition-all text-sm font-medium',
                      settings.theme === t.id ? 'border-gold' : 'border-theme'
                    )}
                    style={{ background: t.bg, color: t.text }}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </SettingSection>

            <SettingSection title="Arabic Font Size">
              <div className="flex items-center gap-3">
                <span className="text-sub text-sm">A</span>
                <input
                  type="range"
                  min={18}
                  max={40}
                  value={settings.fontSize}
                  onChange={(e) => updateSetting('fontSize', parseInt(e.target.value))}
                  className="flex-1"
                />
                <span className="text-main font-bold">{settings.fontSize}px</span>
              </div>
              <div className="mt-2 bg-secondary rounded-xl p-3 text-center">
                <span className="font-quran text-quran-color" style={{ fontSize: settings.fontSize }}>
                  بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ
                </span>
              </div>
            </SettingSection>

            <SettingSection title="Arabic Script">
              <div className="grid grid-cols-2 gap-2">
                {([
                  { id: 'uthmani', label: 'Uthmani Hafs', desc: 'Standard mushaf' },
                  { id: 'indopak', label: 'IndoPak Naskh', desc: 'South Asian style' },
                ] as const).map((s) => (
                  <button
                    key={s.id}
                    onClick={() => updateSetting('scriptType', s.id)}
                    className={clsx(
                      'p-3 rounded-xl border-2 transition-all text-left',
                      settings.scriptType === s.id ? 'border-gold bg-gold/5' : 'border-theme'
                    )}
                  >
                    <div className="text-main font-medium text-sm">{s.label}</div>
                    <div className="text-sub text-xs">{s.desc}</div>
                  </button>
                ))}
              </div>
            </SettingSection>

            <SettingSection title="Accessibility">
              <ToggleSetting
                label="Dyslexia-Friendly Spacing"
                description="Increases letter and line spacing"
                value={settings.dyslexiaSpacing}
                onChange={(v) => updateSetting('dyslexiaSpacing', v)}
              />
              <ToggleSetting
                label="Reduce Motion"
                description="Disable page-turn animations"
                value={settings.reduceMotion}
                onChange={(v) => updateSetting('reduceMotion', v)}
              />
            </SettingSection>
          </div>
        )}

        {section === 'reading' && (
          <div className="p-4 space-y-6">
            <SettingSection title="Translation">
              <div className="space-y-2">
                {TRANSLATIONS.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => updateSetting('selectedTranslation', t.id)}
                    className={clsx(
                      'w-full flex items-center justify-between p-3 rounded-xl border-2 transition-all text-left',
                      settings.selectedTranslation === t.id ? 'border-gold bg-gold/5' : 'border-theme'
                    )}
                  >
                    <div>
                      <div className="text-main font-medium text-sm">{t.name}</div>
                      <div className="text-sub text-xs">{t.authorName} · {t.language}</div>
                    </div>
                    {settings.selectedTranslation === t.id && (
                      <span className="text-gold text-lg">✓</span>
                    )}
                  </button>
                ))}
              </div>
            </SettingSection>

            <SettingSection title="Display Options">
              <ToggleSetting
                label="Show Translation Inline"
                description="Show translation beneath each ayah"
                value={settings.showTranslation}
                onChange={(v) => updateSetting('showTranslation', v)}
              />
              <ToggleSetting
                label="Tajweed Color Coding"
                description="Color letters by tajweed rule"
                value={settings.showTajweed}
                onChange={(v) => updateSetting('showTajweed', v)}
              />
            </SettingSection>
          </div>
        )}

        {section === 'audio' && (
          <div className="p-4 space-y-6">
            <SettingSection title="Default Playback Speed">
              <div className="flex gap-2 flex-wrap">
                {[0.5, 0.75, 1, 1.25, 1.5, 2].map((s) => (
                  <button
                    key={s}
                    onClick={() => updateSetting('audioSpeed', s)}
                    className={clsx(
                      'px-3 py-1.5 rounded-full text-sm border transition-colors',
                      settings.audioSpeed === s
                        ? 'border-gold bg-gold/10 text-gold'
                        : 'border-theme text-sub hover:border-gold/30'
                    )}
                  >
                    {s}×
                  </button>
                ))}
              </div>
            </SettingSection>
          </div>
        )}

        {section === 'prayer' && <PrayerTimes />}
        {section === 'qibla' && <QiblaCompass />}
        {section === 'dhikr' && <DhikrCounter />}
      </div>
    </div>
  )
}

function SettingSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-main font-semibold text-sm mb-3">{title}</h3>
      {children}
    </div>
  )
}

function ToggleSetting({
  label, description, value, onChange,
}: {
  label: string; description?: string; value: boolean; onChange: (v: boolean) => void
}) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-theme last:border-0">
      <div>
        <div className="text-main text-sm">{label}</div>
        {description && <div className="text-sub text-xs">{description}</div>}
      </div>
      <button
        onClick={() => onChange(!value)}
        className={clsx(
          'w-12 h-6 rounded-full transition-colors relative flex-shrink-0',
          value ? 'bg-accent' : 'bg-secondary border border-theme'
        )}
      >
        <span
          className={clsx(
            'absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform',
            value ? 'translate-x-6' : 'translate-x-0.5'
          )}
        />
      </button>
    </div>
  )
}
