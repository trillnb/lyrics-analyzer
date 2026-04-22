import { useAppStore } from '../../store/useAppStore'
import { useT } from '../../i18n/useT'
import type { RhymeType } from '../../types/analysis'
import type { TKey } from '../../i18n/translations'

const FILTER_KEYS: { value: RhymeType | 'all'; labelKey: TKey }[] = [
  { value: 'all', labelKey: 'filter_all' },
  { value: 'perfect', labelKey: 'filter_perfect' },
  { value: 'slant', labelKey: 'filter_slant' },
  { value: 'internal', labelKey: 'filter_internal' },
  { value: 'assonance', labelKey: 'filter_assonance' },
  { value: 'alliteration', labelKey: 'filter_alliteration' },
]

export function RhymeFilter() {
  const { activeRhymeFilter, setRhymeFilter } = useAppStore()
  const t = useT()

  return (
    <div className="flex flex-wrap gap-1">
      {FILTER_KEYS.map((f) => (
        <button
          key={f.value}
          onClick={() => setRhymeFilter(f.value)}
          className={`font-mono text-xs px-3 py-1.5 border transition-colors ${
            activeRhymeFilter === f.value
              ? 'border-accent text-accent bg-accent/10'
              : 'border-border text-text-muted hover:border-border-muted hover:text-text-primary'
          }`}
        >
          {t(f.labelKey)}
        </button>
      ))}
    </div>
  )
}
