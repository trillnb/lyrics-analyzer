interface LineNumbersProps {
  count: number
}

export function LineNumbers({ count }: LineNumbersProps) {
  return (
    <div className="select-none text-right pr-3 pt-3 font-mono text-xs text-text-faint leading-6 min-w-[2.5rem]">
      {Array.from({ length: Math.max(count, 1) }, (_, i) => (
        <div key={i} className="h-6">{i + 1}</div>
      ))}
    </div>
  )
}
