import type { ReactNode } from 'react'
import { useAppStore } from '../../store/useAppStore'
import { useT } from '../../i18n/useT'
import { Button } from '../ui/Button'
import { ScoreBadge } from './ScoreBadge'
import { EmotionTags } from './EmotionTags'
import { StructureMap } from './StructureMap'
import { PoeticDevices } from './PoeticDevices'
import { CriticalReview } from './CriticalReview'
import { RhymeVision } from '../RhymeVision'

interface CardProps {
  label: string
  children: ReactNode
  delay?: number
}

function Card({ label, children, delay = 0 }: CardProps) {
  return (
    <div
      className="border border-border bg-bg-card p-4 space-y-2 animate-fade-up"
      style={{ animationDelay: `${delay}ms`, animationFillMode: 'both' }}
    >
      <div className="font-mono text-[10px] text-text-faint uppercase tracking-widest">{label}</div>
      {children}
    </div>
  )
}

export function AnalysisResult() {
  const { result, title, artist, saveToHistory, reset, analyze, showToast, lyrics } = useAppStore()
  const t = useT()

  if (!result) return null

  const displayTitle = title || t('fallback_title')
  const displayArtist = artist || t('fallback_artist')

  function copyAnalysis() {
    if (!result) return
    const md = `# ${displayTitle} — ${displayArtist}\n\n**Score:** ${result.score}/100\n**Theme:** ${result.theme}\n**Mood:** ${result.mood}\n**Genre:** ${result.genre_feel}\n**Rhyme Scheme:** ${result.rhyme_scheme}\n\n**Emotions:** ${result.emotions.join(', ')}\n\n**Narrative:** ${result.narrative}\n\n**Standout Line:** "${result.standout_line}"\n\n**Structure:** ${result.structure.map((s) => s.label).join(' → ')}\n\n**Poetic Devices:**\n${result.poetic_devices.map((d) => `- **${d.name}**: "${d.example}" — ${d.explanation}`).join('\n')}\n\n**Review:**\n${result.overall}`
    navigator.clipboard.writeText(md).then(() => showToast(t('toast_copied'), 'success'))
  }

  const cards = [
    {
      label: t('card_theme_genre'),
      content: (
        <>
          <p className="font-mono text-sm text-text-primary">{result.theme}</p>
          <p className="font-mono text-xs text-text-muted mt-1">{result.genre_feel}</p>
        </>
      ),
    },
    {
      label: t('card_mood_rhyme'),
      content: (
        <>
          <p className="font-mono text-sm text-text-primary">{result.mood}</p>
          <p className="font-mono text-xs text-accent mt-1">{result.rhyme_scheme}</p>
        </>
      ),
    },
    {
      label: t('card_emotions'),
      content: <EmotionTags emotions={result.emotions} />,
    },
    {
      label: t('card_narrative'),
      content: <p className="font-mono text-sm text-text-secondary leading-relaxed">{result.narrative}</p>,
    },
    {
      label: t('card_standout'),
      content: (
        <div className="border-l-4 border-accent pl-3 py-1">
          <p className="font-serif text-base text-text-primary italic">"{result.standout_line}"</p>
        </div>
      ),
    },
    {
      label: t('card_structure'),
      content: <StructureMap structure={result.structure} />,
    },
    {
      label: t('card_devices'),
      content: <PoeticDevices devices={result.poetic_devices} />,
    },
    {
      label: t('card_review'),
      content: <CriticalReview overall={result.overall} />,
    },
  ]

  return (
    <div className="mt-10 space-y-6">
      <div className="flex items-center gap-4 animate-fade-up">
        <ScoreBadge score={result.score} />
        <div>
          <h2 className="font-serif text-2xl text-text-primary">{displayTitle}</h2>
          <p className="font-mono text-sm text-text-muted">{displayArtist}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {cards.map((card, i) => (
          <Card key={card.label} label={card.label} delay={i * 50}>
            {card.content}
          </Card>
        ))}
      </div>

      <RhymeVision lyrics={lyrics} rhymeGroups={result.rhyme_groups ?? []} />

      <div className="flex flex-wrap gap-3 pt-2">
        <Button variant="secondary" onClick={copyAnalysis}>{t('btn_copy')}</Button>
        <Button variant="secondary" onClick={saveToHistory}>{t('btn_save')}</Button>
        <Button variant="ghost" onClick={() => void analyze()}>{t('btn_reanalyze')}</Button>
        <Button variant="ghost" onClick={reset}>{t('btn_new')}</Button>
      </div>
    </div>
  )
}
