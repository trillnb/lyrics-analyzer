import { useState, useRef, useEffect } from 'react'
import { searchTracks } from '../../api/lyrics'
import type { LyricsSearchResult } from '../../api/lyrics'
import { useAppStore } from '../../store/useAppStore'
import { useT } from '../../i18n/useT'
import { useClickOutside } from '../../hooks/useClickOutside'

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return debounced
}

export function SongSearch() {
  const { setLyrics, setTitle, setArtist } = useAppStore()
  const t = useT()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<LyricsSearchResult[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const debouncedQuery = useDebounce(query, 350)

  useEffect(() => {
    if (debouncedQuery.trim().length < 2) {
      setResults([])
      setOpen(false)
      return
    }
    const controller = new AbortController()
    setIsSearching(true)
    searchTracks(debouncedQuery, controller.signal)
      .then((res) => {
        setResults(res)
        setOpen(res.length > 0)
      })
      .catch((err) => {
        if ((err as Error).name !== 'AbortError') setResults([])
      })
      .finally(() => setIsSearching(false))
    return () => controller.abort()
  }, [debouncedQuery])

  useClickOutside(containerRef, () => setOpen(false))

  function handleSelect(track: LyricsSearchResult) {
    setTitle(track.trackName)
    setArtist(track.artistName)
    setLyrics(track.plainLyrics.slice(0, 4000))
    setQuery('')
    setOpen(false)
    setResults([])
  }

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setOpen(true)}
          placeholder={t('search_placeholder')}
          className="w-full bg-bg-card border border-border text-text-primary font-mono text-sm px-3 py-2 pr-8 focus:outline-none focus:border-accent placeholder-text-faintest transition-colors"
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-text-faint">
          {isSearching
            ? <span className="font-mono text-xs animate-pulse">...</span>
            : <span className="text-xs">⌕</span>
          }
        </div>
      </div>

      {open && results.length > 0 && (
        <div className="absolute z-50 top-full left-0 right-0 mt-0.5 border border-border bg-bg-card shadow-2xl max-h-72 overflow-y-auto">
          {results.map((track) => (
            <button
              key={track.id}
              onClick={() => handleSelect(track)}
              className="w-full text-left px-3 py-2.5 border-b border-border last:border-b-0 hover:bg-bg-card-hover transition-colors"
            >
              <div className="font-mono text-sm text-text-primary truncate">{track.trackName}</div>
              <div className="font-mono text-xs text-text-muted truncate">{track.artistName} · {track.albumName}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
