import { useAppStore } from '../store/useAppStore'
import { translations } from './translations'
import type { TKey } from './translations'

export function useT() {
  const language = useAppStore((s) => s.language)
  return (key: TKey): string => translations[language][key]
}
