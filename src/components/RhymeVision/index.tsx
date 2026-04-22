import type { RhymeGroup } from '../../types/analysis'
import { useT } from '../../i18n/useT'
import { RhymeText } from './RhymeText'
import { RhymeMap } from './RhymeMap'
import { DensityBar } from './DensityBar'
import { RhymeFilter } from './RhymeFilter'

interface RhymeVisionProps {
  lyrics: string
  rhymeGroups: RhymeGroup[]
}

export function RhymeVision({ lyrics, rhymeGroups }: RhymeVisionProps) {
  const t = useT()
  const hasGroups = rhymeGroups.length > 0

  return (
    <div className="border border-border bg-bg-card p-6 space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-serif text-xl text-text-primary">{t('rhyme_vision_title')}</h3>
          <p className="font-mono text-xs text-text-muted mt-0.5">
            {hasGroups ? `${rhymeGroups.length} ${t('rhyme_groups_detected')}` : t('rhyme_none')}
          </p>
        </div>
        {hasGroups && <RhymeFilter />}
      </div>

      {hasGroups && <DensityBar rhymeGroups={rhymeGroups} />}

      <div className="border border-border-muted p-4 bg-bg-base">
        <RhymeText lyrics={lyrics} rhymeGroups={rhymeGroups} />
      </div>

      {hasGroups && <RhymeMap lyrics={lyrics} rhymeGroups={rhymeGroups} />}
    </div>
  )
}
