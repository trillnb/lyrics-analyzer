import { useAppStore } from '../../store/useAppStore'

export function Toast() {
  const toast = useAppStore((s) => s.toast)

  if (!toast) return null

  const colors = toast.type === 'success'
    ? 'border-accent text-accent bg-bg-card'
    : 'border-red-500 text-red-400 bg-bg-card'

  return (
    <div
      className={`fixed bottom-6 right-6 z-50 px-4 py-3 border font-mono text-sm max-w-xs animate-fade-up ${colors}`}
      role="alert"
    >
      {toast.message}
    </div>
  )
}
