import { create } from 'zustand'
import { analyzeLyrics } from '../api/claude'
import type { AnalysisResult, HistoryItem, RhymeType } from '../types/analysis'
import { translations } from '../i18n/translations'
import type { Lang, Theme } from '../i18n/translations'

const THEMES: Theme[] = ['dark', 'light', 'sepia', 'midnight']

let toastTimer: ReturnType<typeof setTimeout> | null = null

const HISTORY_KEY = 'lyrics-analyzer-history'
const LANG_KEY = 'lyrics-analyzer-lang'
const THEME_KEY = 'lyrics-analyzer-theme'
const MAX_HISTORY = 50

function loadHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY)
    return raw ? (JSON.parse(raw) as HistoryItem[]) : []
  } catch {
    return []
  }
}

function saveHistory(items: HistoryItem[]) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(items))
}

function loadLang(): Lang {
  const saved = localStorage.getItem(LANG_KEY)
  return saved === 'ru' ? 'ru' : 'en'
}

function loadTheme(): Theme {
  const saved = localStorage.getItem(THEME_KEY)
  return (THEMES.includes(saved as Theme) ? saved : 'dark') as Theme
}

function tr(lang: Lang, key: keyof typeof translations.en): string {
  return translations[lang][key]
}

interface AppState {
  lyrics: string
  title: string
  artist: string
  isLoading: boolean
  loadingStage: 'idle' | 'analyzing' | 'rhymes' | 'done'
  error: string | null
  result: AnalysisResult | null

  history: HistoryItem[]

  activeRhymeGroup: number | null
  hoveredRhymeGroup: number | null
  activeRhymeFilter: RhymeType | 'all'
  rhymeViewMode: 'all' | 'perfect' | 'slant' | 'internal' | 'assonance' | 'alliteration'

  toast: { message: string; type: 'success' | 'error' } | null

  language: Lang
  theme: Theme

  setLyrics: (v: string) => void
  setTitle: (v: string) => void
  setArtist: (v: string) => void
  analyze: () => Promise<void>
  reset: () => void
  saveToHistory: () => void
  deleteFromHistory: (id: string) => void
  clearHistory: () => void
  loadFromHistory: (item: HistoryItem) => void
  setActiveRhymeGroup: (id: number | null) => void
  setHoveredRhymeGroup: (id: number | null) => void
  setRhymeFilter: (type: RhymeType | 'all') => void
  showToast: (message: string, type: 'success' | 'error') => void
  setLanguage: (lang: Lang) => void
  setTheme: (theme: Theme) => void
}

export const useAppStore = create<AppState>((set, get) => ({
  lyrics: '',
  title: '',
  artist: '',
  isLoading: false,
  loadingStage: 'idle',
  error: null,
  result: null,

  history: loadHistory(),

  activeRhymeGroup: null,
  hoveredRhymeGroup: null,
  activeRhymeFilter: 'all',
  rhymeViewMode: 'all',

  toast: null,

  language: loadLang(),
  theme: loadTheme(),

  setLyrics: (v) => set({ lyrics: v }),
  setTitle: (v) => set({ title: v }),
  setArtist: (v) => set({ artist: v }),

  analyze: async () => {
    const { lyrics, title, artist, language } = get()
    const lineCount = lyrics.split('\n').filter((l) => l.trim()).length
    if (lineCount < 4) {
      get().showToast(tr(language, 'hint_min_lines'), 'error')
      return
    }
    set({ isLoading: true, loadingStage: 'analyzing', error: null, result: null })

    try {
      const result = await analyzeLyrics(lyrics, title, artist, (stage) => {
        set({ loadingStage: stage })
      }, language)
      set({ result, loadingStage: 'done', isLoading: false })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error'
      set({ error: message, isLoading: false, loadingStage: 'idle' })
      get().showToast(tr(language, 'toast_api_error'), 'error')
    }
  },

  reset: () =>
    set({
      lyrics: '',
      title: '',
      artist: '',
      result: null,
      error: null,
      loadingStage: 'idle',
      activeRhymeGroup: null,
      hoveredRhymeGroup: null,
      activeRhymeFilter: 'all',
    }),

  saveToHistory: () => {
    const { result, lyrics, title, artist, history, language } = get()
    if (!result) return

    const item: HistoryItem = {
      id: Date.now().toString(),
      title: title || tr(language, 'fallback_title'),
      artist: artist || tr(language, 'fallback_artist'),
      date: new Date().toISOString(),
      score: result.score,
      analysis: result,
      lyrics,
    }

    const updated = [item, ...history].slice(0, MAX_HISTORY)
    saveHistory(updated)
    set({ history: updated })
    get().showToast(tr(language, 'toast_saved'), 'success')
  },

  deleteFromHistory: (id) => {
    const updated = get().history.filter((h) => h.id !== id)
    saveHistory(updated)
    set({ history: updated })
  },

  clearHistory: () => {
    saveHistory([])
    set({ history: [] })
  },

  loadFromHistory: (item) => {
    set({
      lyrics: item.lyrics,
      title: item.title,
      artist: item.artist,
      result: item.analysis,
      loadingStage: 'done',
      activeRhymeGroup: null,
      activeRhymeFilter: 'all',
    })
  },

  setActiveRhymeGroup: (id) => set({ activeRhymeGroup: id }),
  setHoveredRhymeGroup: (id) => set({ hoveredRhymeGroup: id }),
  setRhymeFilter: (type) => set({ activeRhymeFilter: type }),

  showToast: (message, type) => {
    if (toastTimer) clearTimeout(toastTimer)
    set({ toast: { message, type } })
    toastTimer = setTimeout(() => set({ toast: null }), 3000)
  },

  setLanguage: (lang) => {
    localStorage.setItem(LANG_KEY, lang)
    set({ language: lang })
  },

  setTheme: (theme) => {
    localStorage.setItem(THEME_KEY, theme)
    document.documentElement.setAttribute('data-theme', theme)
    set({ theme })
  },
}))
