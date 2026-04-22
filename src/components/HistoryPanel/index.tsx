import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '../../store/useAppStore'
import { useT } from '../../i18n/useT'
import { pluralizeAnalyses } from '../../i18n/translations'
import { HistoryCard } from './HistoryCard'
import { Button } from '../ui/Button'

export function HistoryPanel() {
  const { history, clearHistory, language } = useAppStore()
  const navigate = useNavigate()
  const t = useT()
  const [confirmClear, setConfirmClear] = useState(false)

  function handleClear() {
    if (confirmClear) {
      clearHistory()
      setConfirmClear(false)
    } else {
      setConfirmClear(true)
    }
  }

  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center space-y-4">
        <div className="font-serif text-4xl text-text-faintest">♪</div>
        <p className="font-mono text-sm text-text-muted">{t('history_empty')}</p>
        <Button variant="secondary" onClick={() => navigate('/')}>{t('btn_start')}</Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="font-mono text-sm text-text-muted">{pluralizeAnalyses(history.length, language)}</p>
        <Button variant="danger" size="sm" onClick={handleClear}>
          {confirmClear ? t('btn_confirm_clear') : t('btn_clear')}
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {history.map((item) => (
          <HistoryCard key={item.id} item={item} />
        ))}
      </div>
    </div>
  )
}
