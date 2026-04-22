import type { RhymeGroup } from '../../types/analysis'
import { useT } from '../../i18n/useT'

interface DensityBarProps {
  rhymeGroups: RhymeGroup[]
}

export function DensityBar({ rhymeGroups }: DensityBarProps) {
  const t = useT()

  const sectionCounts: Record<string, number> = {}
  for (const group of rhymeGroups) {
    for (const section of group.sections) {
      sectionCounts[section] = (sectionCounts[section] ?? 0) + group.words.length
    }
  }

  const entries = Object.entries(sectionCounts)
  if (entries.length === 0) return null

  const max = Math.max(...entries.map(([, v]) => v))

  return (
    <div className="space-y-2 mt-4">
      <div className="font-mono text-[10px] text-text-faint uppercase tracking-widest">{t('density_title')}</div>
      {entries.map(([section, count]) => (
        <div key={section} className="flex items-center gap-3">
          <span className="font-mono text-xs text-text-muted w-24 shrink-0">{section}</span>
          <div className="flex-1 bg-border h-2 relative group">
            <div
              className="h-full bg-accent transition-all"
              style={{ width: `${(count / max) * 100}%` }}
            />
            <div className="absolute -top-7 left-0 hidden group-hover:block font-mono text-xs bg-bg-card border border-border px-2 py-1 whitespace-nowrap pointer-events-none">
              {count} {t('density_rhymes_in')} {section}
            </div>
          </div>
          <span className="font-mono text-xs text-text-faint w-4 text-right">{count}</span>
        </div>
      ))}
    </div>
  )
}
