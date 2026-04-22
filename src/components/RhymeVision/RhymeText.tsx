import { useState, useMemo } from 'react'
import type { RhymeGroup, RhymeType } from '../../types/analysis'
import { getRhymeColor } from '../../utils/rhymeColors'
import { useAppStore } from '../../store/useAppStore'
import { RhymePopover } from './RhymePopover'

function getRhymeStyle(type: RhymeType, color: ReturnType<typeof getRhymeColor>) {
  const base: React.CSSProperties = { backgroundColor: color.bg, color: color.text }
  switch (type) {
    case 'perfect':
      return { ...base, border: `1px solid ${color.border}`, padding: '0 2px' }
    case 'slant':
      return { ...base, border: `1px dashed ${color.border}`, padding: '0 2px' }
    case 'internal':
      return { ...base, borderBottom: `2px solid ${color.border}` }
    case 'multisyllabic':
      return { ...base, border: `1px solid ${color.border}`, outline: `1px solid ${color.border}`, outlineOffset: '2px', padding: '0 2px' }
    case 'anaphora':
      return { ...base, borderLeft: `3px solid ${color.border}`, paddingLeft: '4px' }
    case 'assonance':
      return { ...base, textDecoration: `wavy underline`, textDecorationColor: color.border }
    case 'alliteration':
      return { ...base, textDecoration: `dotted underline`, textDecorationColor: color.border }
    default:
      return base
  }
}

function findWordInLine(
  word: string,
  line: string,
  position: 'start' | 'middle' | 'end'
): { start: number; end: number } | null {
  const clean = (s: string) =>
    s.toLowerCase().replace(/^[.,!?;:"'«»()\-–—]+|[.,!?;:"'«»()\-–—]+$/g, '')

  const needle = clean(word)
  if (!needle) return null

  const haystack = line.toLowerCase()

  const hits: number[] = []
  let idx = haystack.indexOf(needle)
  while (idx !== -1) {
    hits.push(idx)
    idx = haystack.indexOf(needle, idx + 1)
  }

  if (hits.length === 0) return null

  let chosen: number
  if (position === 'end') chosen = hits[hits.length - 1]
  else if (position === 'start') chosen = hits[0]
  else chosen = hits[Math.floor(hits.length / 2)]

  return { start: chosen, end: chosen + needle.length }
}

type Marker = { start: number; end: number; groupId: number; type: RhymeType; word: string }

interface Segment {
  text: string
  groupId?: number
  type?: RhymeType
  word?: string
}

// Builds a per-line marker index once instead of iterating all groups × words per line.
// Falls back to ±3 line search when the AI returns a wrong line number.
function buildLineIndex(
  lines: string[],
  groups: RhymeGroup[],
  filter: RhymeType | 'all'
): Map<number, Marker[]> {
  const index = new Map<number, Marker[]>()

  for (const group of groups) {
    if (filter !== 'all' && group.type !== filter) continue
    for (const rw of group.words) {
      // Try the declared line first, then ±3 neighbours (AI line numbers are often off)
      let foundLine = -1
      let pos: { start: number; end: number } | null = null

      const offsets = [0, 1, -1, 2, -2, 3, -3]
      for (const offset of offsets) {
        const li = rw.line + offset
        if (li < 0 || li >= lines.length) continue
        pos = findWordInLine(rw.word, lines[li], rw.position)
        if (pos) { foundLine = li; break }
      }

      if (!pos || foundLine === -1) continue

      const existing = index.get(foundLine) ?? []
      const overlaps = existing.some((m) => pos!.start < m.end && pos!.end > m.start)
      if (!overlaps) {
        existing.push({ start: pos.start, end: pos.end, groupId: group.group_id, type: group.type, word: rw.word })
        index.set(foundLine, existing)
      }
    }
  }

  for (const markers of index.values()) {
    markers.sort((a, b) => a.start - b.start)
  }

  return index
}

function buildSegments(line: string, markers: Marker[]): Segment[] {
  const segments: Segment[] = []
  let cursor = 0

  for (const m of markers) {
    if (m.start > cursor) segments.push({ text: line.slice(cursor, m.start) })
    segments.push({ text: line.slice(m.start, m.end), groupId: m.groupId, type: m.type, word: m.word })
    cursor = m.end
  }
  if (cursor < line.length) segments.push({ text: line.slice(cursor) })

  return segments
}

interface RhymeTextProps {
  lyrics: string
  rhymeGroups: RhymeGroup[]
}

export function RhymeText({ lyrics, rhymeGroups }: RhymeTextProps) {
  const { activeRhymeGroup, hoveredRhymeGroup, setActiveRhymeGroup, setHoveredRhymeGroup, activeRhymeFilter } = useAppStore()
  const [popover, setPopover] = useState<{ group: RhymeGroup; rect: DOMRect } | null>(null)

  const lines = useMemo(() => lyrics.split('\n'), [lyrics])
  const lineIndex = useMemo(
    () => buildLineIndex(lines, rhymeGroups, activeRhymeFilter),
    [lines, rhymeGroups, activeRhymeFilter]
  )

  function handleSpanClick(e: React.MouseEvent<HTMLSpanElement>, groupId: number) {
    const group = rhymeGroups.find((g) => g.group_id === groupId)
    if (!group) return
    const rect = e.currentTarget.getBoundingClientRect()
    setActiveRhymeGroup(groupId)
    setPopover({ group, rect })
  }

  return (
    <div className="relative">
      <div className="font-mono text-sm leading-7 text-text-secondary whitespace-pre-wrap">
        {lines.map((line, li) => {
          const markers = lineIndex.get(li) ?? []
          const segments = buildSegments(line, markers)
          return (
            <div key={li} className="flex gap-3">
              <span className="text-text-faintest text-xs w-5 text-right shrink-0 mt-1 select-none">{li + 1}</span>
              <span>
                {segments.map((seg, si) => {
                  if (seg.groupId === undefined) return <span key={si}>{seg.text}</span>

                  const color = getRhymeColor(seg.groupId)
                  const isActive = activeRhymeGroup === seg.groupId
                  const isHovered = hoveredRhymeGroup === seg.groupId
                  const activeColor = { ...color, bg: color.bg.replace('0.15', '0.3') }
                  const style = getRhymeStyle(seg.type!, isActive || isHovered ? activeColor : color)

                  return (
                    <span
                      key={si}
                      data-group-id={seg.groupId}
                      data-rhyme-type={seg.type}
                      style={style}
                      className={`cursor-pointer transition-all ${isActive ? 'brightness-150' : ''} ${isHovered ? 'rhyme-pulse' : ''}`}
                      onClick={(e) => handleSpanClick(e, seg.groupId!)}
                      onMouseEnter={() => setHoveredRhymeGroup(seg.groupId!)}
                      onMouseLeave={() => setHoveredRhymeGroup(null)}
                    >
                      {seg.text}
                    </span>
                  )
                })}
              </span>
            </div>
          )
        })}
      </div>

      {popover && (
        <RhymePopover
          group={popover.group}
          anchorRect={popover.rect}
          onClose={() => {
            setPopover(null)
            setActiveRhymeGroup(null)
          }}
        />
      )}
    </div>
  )
}
