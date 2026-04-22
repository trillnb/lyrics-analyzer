export interface LyricsSearchResult {
  id: number
  trackName: string
  artistName: string
  albumName: string
  plainLyrics: string
}

const BASE = 'https://lrclib.net/api'

export async function searchTracks(query: string, signal?: AbortSignal): Promise<LyricsSearchResult[]> {
  const res = await fetch(`${BASE}/search?q=${encodeURIComponent(query)}`, { signal })
  if (!res.ok) return []
  const data = await res.json() as LyricsSearchResult[]
  return data.filter((t) => t.plainLyrics).slice(0, 8)
}
