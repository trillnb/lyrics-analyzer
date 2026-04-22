interface ScoreBadgeProps {
  score: number
}

function getScoreColor(score: number) {
  if (score >= 80) return { text: '#64c88c', border: '#64c88c' }
  if (score >= 60) return { text: '#c8a96e', border: '#c8a96e' }
  if (score >= 40) return { text: '#dc8c50', border: '#dc8c50' }
  return { text: '#c8648c', border: '#c8648c' }
}

export function ScoreBadge({ score }: ScoreBadgeProps) {
  const colors = getScoreColor(score)
  return (
    <div
      className="flex flex-col items-center justify-center w-16 h-16 border font-mono shrink-0"
      style={{ borderColor: colors.border, color: colors.text }}
    >
      <span className="text-2xl font-bold leading-none">{score}</span>
      <span className="text-[10px] uppercase tracking-widest mt-0.5">score</span>
    </div>
  )
}
