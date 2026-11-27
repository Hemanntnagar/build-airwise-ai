import { ArrowUpRight, Cloud, Sun, Wind } from 'lucide-react'
import { MetricCard } from '@/components/ui/metric-card'
import {
  PRIMARY_POLLUTANT_KEYS,
  pollutantLevelTone,
  type PrimaryPollutantKey,
} from '@/lib/data/pollutants'
import type { AirReading } from '@/lib/types'
import type { LucideIcon } from 'lucide-react'

const POLLUTANT_ICONS: Record<PrimaryPollutantKey, LucideIcon> = {
  pm25: Wind,
  pm10: Cloud,
  nitrogenDioxide: ArrowUpRight,
  ozone: Sun,
}

const POLLUTANT_NOTES: Record<PrimaryPollutantKey, string> = {
  pm25: 'Fine particles',
  pm10: 'Coarse particles',
  nitrogenDioxide: 'Traffic-related',
  ozone: 'Ground-level O₃',
}

const POLLUTANT_CARD_TONES: Record<PrimaryPollutantKey, string> = {
  pm25: 'pink',
  pm10: 'amber',
  nitrogenDioxide: 'blue',
  ozone: 'gold',
}

function formatValue(value: number | null, digits: number) {
  if (value === null || !Number.isFinite(value)) return '—'
  return value.toFixed(digits)
}

export function PollutantGrid({ reading }: { reading: AirReading }) {
  const snapshots = reading.pollutants.filter(
    (item): item is typeof item & { key: PrimaryPollutantKey } =>
      PRIMARY_POLLUTANT_KEYS.includes(item.key as PrimaryPollutantKey),
  )

  return (
    <section className="metrics-grid" aria-label="Pollutant readings">
      {snapshots.map((pollutant) => (
        <MetricCard
          key={pollutant.key}
          label={pollutant.label}
          value={formatValue(pollutant.value, pollutant.key === 'pm25' ? 1 : 0)}
          unit={pollutant.unit}
          note={`${POLLUTANT_NOTES[pollutant.key]} · ${pollutant.level.replace('_', ' ')}`}
          icon={POLLUTANT_ICONS[pollutant.key]}
          tone={
            pollutant.level === 'unavailable'
              ? POLLUTANT_CARD_TONES[pollutant.key]
              : pollutantLevelTone(pollutant.level)
          }
        />
      ))}
    </section>
  )
}
