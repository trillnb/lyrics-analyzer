import type { PoeticDevice } from '../../types/analysis'

interface PoeticDevicesProps {
  devices: PoeticDevice[]
}

export function PoeticDevices({ devices }: PoeticDevicesProps) {
  return (
    <div className="space-y-3">
      {devices.map((device, i) => (
        <div key={`${device.name}-${i}`} className="border-l-2 border-border-muted pl-3 space-y-0.5">
          <div className="font-mono text-xs text-accent uppercase tracking-wider">{device.name}</div>
          <div className="font-mono text-xs text-text-secondary italic">"{device.example}"</div>
          <div className="font-mono text-xs text-text-muted">{device.explanation}</div>
        </div>
      ))}
    </div>
  )
}
