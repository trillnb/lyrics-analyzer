import { useState, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAppStore } from '../../store/useAppStore'
import { useT } from '../../i18n/useT'
import { useClickOutside } from '../../hooks/useClickOutside'
import type { Theme } from '../../i18n/translations'
import type { TKey } from '../../i18n/translations'

const THEME_CONFIG: { value: Theme; labelKey: TKey; swatch: string }[] = [
  { value: 'dark',     labelKey: 'theme_dark',     swatch: '#0a0a08' },
  { value: 'light',    labelKey: 'theme_light',    swatch: '#f7f4ee' },
  { value: 'sepia',    labelKey: 'theme_sepia',    swatch: '#16100a' },
  { value: 'midnight', labelKey: 'theme_midnight', swatch: '#070b14' },
]

function ThemePicker() {
  const { theme, setTheme } = useAppStore()
  const t = useT()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useClickOutside(ref, () => setOpen(false))

  const current = THEME_CONFIG.find((c) => c.value === theme)!

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 font-mono text-xs px-2.5 py-1.5 border border-border text-text-muted hover:border-accent hover:text-accent transition-colors"
        title="Theme"
      >
        <div className="w-3 h-3 border border-border-muted" style={{ backgroundColor: current.swatch }} />
        <span className="hidden sm:inline">{t(current.labelKey)}</span>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1 border border-border bg-bg-card shadow-xl z-50 min-w-[120px]">
          {THEME_CONFIG.map((cfg) => (
            <button
              key={cfg.value}
              onClick={() => { setTheme(cfg.value); setOpen(false) }}
              className={`flex items-center gap-2 w-full px-3 py-2 font-mono text-xs transition-colors hover:bg-bg-card-hover ${
                theme === cfg.value ? 'text-accent' : 'text-text-muted'
              }`}
            >
              <div className="w-3 h-3 border border-border-muted shrink-0" style={{ backgroundColor: cfg.swatch }} />
              {t(cfg.labelKey)}
              {theme === cfg.value && <span className="ml-auto">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export function Header() {
  const location = useLocation()
  const { history, language, setLanguage } = useAppStore()
  const t = useT()

  return (
    <header className="border-b border-border bg-bg-base sticky top-0 z-40">
      <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="font-serif text-xl text-accent">♪</span>
          <span className="font-serif text-lg text-text-primary">Lyrics Analyzer</span>
        </Link>

        <div className="flex items-center gap-1">
          <nav className="flex items-center gap-1 mr-2">
            <Link
              to="/"
              className={`font-mono text-xs px-3 py-1.5 border transition-colors ${
                location.pathname === '/'
                  ? 'border-accent text-accent'
                  : 'border-transparent text-text-muted hover:text-text-primary'
              }`}
            >
              {t('nav_analyze')}
            </Link>
            <Link
              to="/history"
              className={`font-mono text-xs px-3 py-1.5 border transition-colors ${
                location.pathname === '/history'
                  ? 'border-accent text-accent'
                  : 'border-transparent text-text-muted hover:text-text-primary'
              }`}
            >
              {t('nav_history')}{history.length > 0 && <span className="ml-1 text-text-faint">({history.length})</span>}
            </Link>
          </nav>

          <div className="flex items-center gap-1 border-l border-border pl-2">
            <ThemePicker />
            <button
              onClick={() => setLanguage(language === 'en' ? 'ru' : 'en')}
              className="font-mono text-xs px-2.5 py-1.5 border border-border text-text-muted hover:border-accent hover:text-accent transition-colors"
            >
              {t('toggle_lang')}
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
