import { useRef, type ChangeEvent } from 'react'
import { useAppStore } from '../../store/useAppStore'
import { useT } from '../../i18n/useT'
import { pluralizeLines } from '../../i18n/translations'
import { Button } from '../ui/Button'
import { LineNumbers } from './LineNumbers'
import { SongSearch } from '../SongSearch'

const EXAMPLE_LYRICS = `I've been working on the railroad
All the livelong day
I've been working on the railroad
Just to pass the time away
Can't you hear the whistle blowing
Rise up so early in the morn
Can't you hear the captain shouting
Dinah, blow your horn`

const MAX_CHARS = 4000

export function LyricsInput() {
  const { lyrics, title, artist, setLyrics, setTitle, setArtist, analyze, isLoading, showToast, language } = useAppStore()
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const t = useT()

  const lines = lyrics.split('\n')
  const lineCount = lines.length
  const nonEmptyLineCount = lines.filter((l) => l.trim()).length
  const wordCount = lyrics.trim() ? lyrics.trim().split(/\s+/).length : 0
  const canAnalyze = nonEmptyLineCount >= 4 && !isLoading

  function handleLyricsChange(e: ChangeEvent<HTMLTextAreaElement>) {
    let value = e.target.value
    if (value.length > MAX_CHARS) {
      value = value.slice(0, MAX_CHARS)
      showToast(t('toast_trimmed'), 'error')
    }
    setLyrics(value)
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-mono text-text-muted mb-1 uppercase tracking-wider">{t('search_label')}</label>
        <SongSearch />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-mono text-text-muted mb-1 uppercase tracking-wider">{t('label_title')}</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t('label_optional')}
            className="w-full bg-bg-card border border-border text-text-primary font-mono text-sm px-3 py-2 focus:outline-none focus:border-accent placeholder-text-faintest transition-colors"
          />
        </div>
        <div>
          <label className="block text-xs font-mono text-text-muted mb-1 uppercase tracking-wider">{t('label_artist')}</label>
          <input
            type="text"
            value={artist}
            onChange={(e) => setArtist(e.target.value)}
            placeholder={t('label_optional')}
            className="w-full bg-bg-card border border-border text-text-primary font-mono text-sm px-3 py-2 focus:outline-none focus:border-accent placeholder-text-faintest transition-colors"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-mono text-text-muted mb-1 uppercase tracking-wider">{t('label_lyrics')}</label>
        <div className="border border-border bg-bg-card flex overflow-hidden focus-within:border-accent transition-colors">
          <LineNumbers count={lineCount} />
          <textarea
            ref={textareaRef}
            value={lyrics}
            onChange={handleLyricsChange}
            placeholder={t('placeholder_lyrics')}
            rows={12}
            className="flex-1 bg-transparent text-text-primary font-mono text-sm px-3 py-3 resize-none focus:outline-none leading-6 placeholder-text-faintest"
          />
        </div>
        <div className="flex items-center justify-between mt-1.5">
          <span className="font-mono text-xs text-text-faint">
            {pluralizeLines(lineCount, language)} · {wordCount} {t('counter_words')}
          </span>
          <div className="flex items-center gap-3">
            {nonEmptyLineCount < 4 && lyrics.trim().length > 0 && (
              <span className="font-mono text-xs text-red-400">{t('hint_min_lines')}</span>
            )}
            {lyrics.length >= MAX_CHARS && (
              <span className="font-mono text-xs text-yellow-500">{t('hint_max_chars')}</span>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 items-center">
        <Button onClick={() => void analyze()} disabled={!canAnalyze} size="lg" variant="primary">
          {isLoading ? t('btn_analyzing') : t('btn_analyze')}
        </Button>
        <Button variant="ghost" size="md" onClick={() => setLyrics(EXAMPLE_LYRICS)}>
          {t('btn_example')}
        </Button>
      </div>
    </div>
  )
}
