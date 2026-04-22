import type { StructureBlock } from '../../types/analysis'

const TYPE_COLORS: Record<string, string> = {
  intro: '#64a0dc',
  verse: '#c8a96e',
  'pre-chorus': '#b478dc',
  chorus: '#c8648c',
  bridge: '#dc8c50',
  outro: '#6a8a7a',
  hook: '#64c88c',
}

interface StructureMapProps {
  structure: StructureBlock[]
}

export function StructureMap({ structure }: StructureMapProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {structure.map((block, i) => (
        <div
          key={i}
          className="flex items-center gap-1.5 font-mono text-xs px-2 py-1 border border-border"
        >
          <div
            className="w-2 h-2 shrink-0"
            style={{ backgroundColor: TYPE_COLORS[block.type] ?? '#8a8a7a' }}
          />
          <span className="text-text-secondary">{block.label}</span>
        </div>
      ))}
    </div>
  )
}
