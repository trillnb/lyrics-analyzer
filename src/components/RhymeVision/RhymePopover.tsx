import { useRef } from 'react'
import type { RhymeGroup } from '../../types/analysis'
import { getRhymeColor } from '../../utils/rhymeColors'
import { useT } from '../../i18n/useT'
import { useClickOutside } from '../../hooks/useClickOutside'

const TYPE_ICONS: Record<string, string> = {
  perfect: '◆',
  slant: '◇',
  internal: '—',
  multisyllabic: '◈',
  anaphora: '|',
  assonance: '~',
  alliteration: '·',
}

interface RhymePopoverProps {
  group: RhymeGroup
  anchorRect: DOMRect
  onClose: () => void
}

export function RhymePopover({ group, anchorRect, onClose }: RhymePopoverProps) {
  const ref = useRef<HTMLDivElement>(null)
  const color = getRhymeColor(group.group_id)
  const t = useT()

  useClickOutside(ref, onClose)

  // position: fixed — coords relative to viewport only
  const top = anchorRect.top - 8
  const left = anchorRect.left

  const uniqueWords = [...new Set(group.words.map((w) => w.word))]

  return (
    <div
      ref={ref}
      className="fixed z-50 w-72 border p-4 shadow-2xl font-mono text-sm"
      style={{
        top,
        left,
        transform: 'translateY(-100%)',
        backgroundColor: 'var(--bg-card)',
        borderColor: color.border,
      }}
    >
      <button
        onClick={onClose}
        className="absolute top-2 right-2 text-text-faint hover:text-text-primary text-xs"
      >
        ✕
      </button>
      <div className="flex items-center gap-2 mb-3" style={{ color: color.text }}>
        <span className="text-base">{TYPE_ICONS[group.type] ?? '◆'}</span>
        <span className="uppercase tracking-wider text-xs">{group.type_label}</span>
      </div>
      <div className="text-text-primary mb-2 font-semibold">
        {uniqueWords.join(' → ')}
      </div>
      <p className="text-text-muted text-xs mb-2">{group.explanation}</p>
      <p className="text-xs mb-2">
        <span className="text-text-faint">{t('popover_effect')} </span>
        <span className="text-text-secondary">{group.effect}</span>
      </p>
      {group.sections.length > 0 && (
        <p className="text-xs">
          <span className="text-text-faint">{t('popover_sections')} </span>
          <span className="text-text-secondary">{group.sections.join(', ')}</span>
        </p>
      )}
    </div>
  )
}
