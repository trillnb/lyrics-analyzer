import { useT } from '../i18n/useT'
import { HistoryPanel } from '../components/HistoryPanel'

export function History() {
  const t = useT()

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="font-serif text-3xl text-text-primary mb-1">{t('history_title')}</h1>
        <p className="font-mono text-sm text-text-muted">{t('history_subtitle')}</p>
      </div>
      <HistoryPanel />
    </main>
  )
}
