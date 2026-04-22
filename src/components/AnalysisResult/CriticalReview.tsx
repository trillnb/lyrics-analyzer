interface CriticalReviewProps {
  overall: string
}

export function CriticalReview({ overall }: CriticalReviewProps) {
  return (
    <div className="border-l-4 border-accent pl-4 py-1">
      <p className="font-mono text-sm text-text-secondary leading-relaxed italic">"{overall}"</p>
    </div>
  )
}
