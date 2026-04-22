interface EmotionTagsProps {
  emotions: string[]
}

export function EmotionTags({ emotions }: EmotionTagsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {emotions.map((emotion, i) => (
        <span
          key={i}
          className="font-mono text-xs px-2 py-1 border border-border-muted text-text-muted"
        >
          {emotion}
        </span>
      ))}
    </div>
  )
}
