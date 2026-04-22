import { useAppStore } from '../store/useAppStore'
import { useT } from '../i18n/useT'
import { LyricsInput } from '../components/LyricsInput'
import { AnalysisResult } from '../components/AnalysisResult'
import { AnalysisSkeleton } from '../components/ui/Skeleton'

const API_KEY = import.meta.env.VITE_GROQ_API_KEY as string | undefined

function ApiKeyWarning() {
  const t = useT()
  return (
    <div className="border border-yellow-800 bg-yellow-950/20 p-6 font-mono space-y-3">
      <p className="text-yellow-400 text-sm font-semibold">{t('api_warning_title')}</p>
      <p className="text-text-muted text-xs leading-relaxed">
        {t('api_warning_desc')} <span className="text-text-secondary">.env</span>
      </p>
      <pre className="text-xs text-yellow-300 bg-bg-base p-3 border border-border">
        VITE_GROQ_API_KEY=gsk_...
      </pre>
      <p className="text-text-faint text-xs">{t('api_warning_restart')}</p>
    </div>
  )
}

function LoadingState() {
  const loadingStage = useAppStore((s) => s.loadingStage)
  const t = useT()
  const messages: Record<string, string> = {
    analyzing: t('loading_analyzing'),
    rhymes: t('loading_rhymes'),
  }
  return (
    <div>
      <div className="flex items-center gap-3 mt-8 mb-4">
        <div className="w-2 h-2 bg-accent animate-pulse" />
        <span className="font-mono text-sm text-text-muted">
          {messages[loadingStage] ?? t('loading_default')}
        </span>
      </div>
      <AnalysisSkeleton />
    </div>
  )
}

export function Home() {
  const { isLoading, result, error, analyze } = useAppStore()
  const t = useT()

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="font-serif text-3xl md:text-4xl text-text-primary mb-2">
          {t('home_title_line1')}<br />
          <em className="text-accent">{t('home_title_line2')}</em>
        </h1>
        <p className="font-mono text-sm text-text-muted max-w-lg">
          {t('home_desc')}
        </p>
      </div>

      {!API_KEY && <div className="mb-6"><ApiKeyWarning /></div>}

      <LyricsInput />

      {isLoading && <LoadingState />}

      {error && !isLoading && (
        <div className="mt-6 border border-red-900 bg-red-950/20 p-4 flex items-center justify-between">
          <p className="font-mono text-sm text-red-400">{error}</p>
          <button
            onClick={() => void analyze()}
            className="font-mono text-xs text-red-400 border border-red-900 px-3 py-1.5 hover:bg-red-900/20 transition-colors"
          >
            {t('btn_try_again')}
          </button>
        </div>
      )}

      {result && !isLoading && <AnalysisResult />}
    </main>
  )
}
