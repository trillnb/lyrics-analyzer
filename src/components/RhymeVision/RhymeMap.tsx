import type { RhymeGroup } from '../../types/analysis'
import { getRhymeColor } from '../../utils/rhymeColors'
import { useAppStore } from '../../store/useAppStore'
import { useT } from '../../i18n/useT'

interface RhymeMapProps {
  lyrics: string
  rhymeGroups: RhymeGroup[]
}

export function RhymeMap({ lyrics, rhymeGroups }: RhymeMapProps) {
  const { setActiveRhymeGroup, activeRhymeGroup } = useAppStore()
  const t = useT()

  const lines = lyrics.split('\n')
  const lineMap: Map<number, { groupId: number; word: string; type: string }[]> = new Map()

  for (const group of rhymeGroups) {
    for (const rw of group.words) {
      const existing = lineMap.get(rw.line) ?? []
      existing.push({ groupId: group.group_id, word: rw.word, type: group.type })
      lineMap.set(rw.line, existing)
    }
  }

  const entries = [...lineMap.entries()].sort((a, b) => a[0] - b[0])
  if (entries.length === 0) return null

  return (
    <div className="space-y-1 mt-4">
      <div className="font-mono text-[10px] text-text-faint uppercase tracking-widest mb-2">{t('rhyme_map_title')}</div>
      {entries.map(([lineIdx, items]) => {
        const primaryItem = items[0]
        const color = getRhymeColor(primaryItem.groupId)
        const isActive = activeRhymeGroup === primaryItem.groupId
        return (
          <button
            key={lineIdx}
            className="flex items-center gap-3 w-full text-left hover:bg-bg-card-hover transition-colors px-2 py-1"
            onClick={() => setActiveRhymeGroup(isActive ? null : primaryItem.groupId)}
          >
            <span className="font-mono text-xs text-text-faint w-16 shrink-0">{t('rhyme_line')} {lineIdx + 1}</span>
            <div
              className="w-8 h-3 shrink-0 transition-opacity"
              style={{ backgroundColor: color.border, opacity: isActive ? 1 : 0.5 }}
            />
            <span className="font-mono text-xs uppercase tracking-wider" style={{ color: color.text }}>
              {String.fromCharCode(65 + (primaryItem.groupId % 26))}
            </span>
            <span className="font-mono text-xs text-text-muted truncate">
              "{lines[lineIdx]?.slice(0, 40)}{(lines[lineIdx]?.length ?? 0) > 40 ? '…' : ''}"
            </span>
            <div className="ml-auto flex gap-1">
              {items.map((item) => (
                <span key={`${item.groupId}-${item.word}`} className="font-mono text-xs" style={{ color: getRhymeColor(item.groupId).text }}>
                  {item.word}
                </span>
              ))}
            </div>
          </button>
        )
      })}
    </div>
  )
}
