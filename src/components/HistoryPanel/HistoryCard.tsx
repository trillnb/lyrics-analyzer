import { type MouseEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import type { HistoryItem } from '../../types/analysis'
import { useAppStore } from '../../store/useAppStore'
import { useT } from '../../i18n/useT'
import { ScoreBadge } from '../AnalysisResult/ScoreBadge'

interface HistoryCardProps {
  item: HistoryItem
}

export function HistoryCard({ item }: HistoryCardProps) {
  const { loadFromHistory, deleteFromHistory, language } = useAppStore()
  const navigate = useNavigate()
  const t = useT()

  function handleLoad() {
    loadFromHistory(item)
    navigate('/')
  }

  function handleDelete(e: MouseEvent) {
    e.stopPropagation()
    deleteFromHistory(item.id)
  }

  const locale = language === 'ru' ? 'ru-RU' : 'en-US'
  const date = new Date(item.date).toLocaleDateString(locale, {
    month: 'short', day: 'numeric', year: 'numeric',
  })

  return (
    <div
      className="border border-border bg-bg-card hover:bg-bg-card-hover transition-colors cursor-pointer p-4 space-y-3 relative group"
      onClick={handleLoad}
    >
      <button
        onClick={handleDelete}
        className="absolute top-3 right-3 font-mono text-xs text-text-faint hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
        title={t('btn_delete')}
      >
        ✕
      </button>

      <div className="flex items-start gap-3">
        <ScoreBadge score={item.score} />
        <div className="flex-1 min-w-0">
          <h3 className="font-serif text-base text-text-primary truncate">{item.title}</h3>
          <p className="font-mono text-xs text-text-muted">{item.artist}</p>
        </div>
      </div>

      <p className="font-mono text-xs text-text-secondary line-clamp-2 leading-relaxed">
        {item.analysis.theme}
      </p>

      <p className="font-mono text-[10px] text-text-faint">{date}</p>
    </div>
  )
}
