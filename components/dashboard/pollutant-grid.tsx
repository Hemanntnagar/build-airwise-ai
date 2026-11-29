import { ArrowUpRight, Cloud, Sun, Wind } from 'lucide-react'
import {
  POLLUTANT_REFERENCE_SCALES,
  PRIMARY_POLLUTANT_KEYS,
  pollutantLevelTone,
  pollutantScalePosition,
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

function bandLabels(thresholds: [number, number, number]): string[] {
  return [
    `≤${thresholds[0]}`,
    `≤${thresholds[1]}`,
    `≤${thresholds[2]}`,
    `>${thresholds[2]}`,
  ]
}

export function PollutantGrid({ reading }: { reading: AirReading }) {
  const snapshots = reading.pollutants.filter(
    (item): item is typeof item & { key: PrimaryPollutantKey } =>
      PRIMARY_POLLUTANT_KEYS.includes(item.key as PrimaryPollutantKey),
  )

  const scaleByKey = new Map(POLLUTANT_REFERENCE_SCALES.map((scale) => [scale.key, scale]))

  return (
    <section className="metrics-grid pollutant-grid-scaled" aria-label="Pollutant readings">
      {snapshots.map((pollutant) => {
        const scale = scaleByKey.get(pollutant.key)
        const Icon = POLLUTANT_ICONS[pollutant.key]
        const tone =
          pollutant.level === 'unavailable'
            ? POLLUTANT_CARD_TONES[pollutant.key]
            : pollutantLevelTone(pollutant.level)
        const marker = scale ? pollutantScalePosition(pollutant.value, scale.thresholds) : null
        const bands = scale ? bandLabels(scale.thresholds) : []

        return (
          <article key={pollutant.key} className="metric-card pollutant-metric">
            <div className="metric-top">
              <span>{pollutant.label}</span>
              <span className={`metric-icon ${tone}`}>
                <Icon size={17} aria-hidden="true" />
              </span>
            </div>
            <div className="metric-value">
              {formatValue(pollutant.value, pollutant.key === 'pm25' ? 1 : 0)}
              <small>{pollutant.unit}</small>
            </div>
            <p className="pollutant-metric-note">
              {POLLUTANT_NOTES[pollutant.key]} · {pollutant.level.replace('_', ' ')}
            </p>
            {scale ? (
              <div className="pollutant-scale" aria-hidden="true">
                <PollutantLinearScale thresholds={scale.thresholds} marker={marker} />
                <ol className="pollutant-scale-labels">
                  {bands.map((label) => (
                    <li key={label}>{label}</li>
                  ))}
                </ol>
              </div>
            ) : null}
            {scale ? (
              <p className="pollutant-scale-ref">{scale.referenceLabel}</p>
            ) : null}
          </article>
        )
      })}
    </section>
  )
}

function PollutantLinearScale({
  thresholds,
  marker,
}: {
  thresholds: [number, number, number]
  marker: number | null
}) {
  const ceiling = thresholds[2] * 1.35
  const stops = [0, thresholds[0] / ceiling, thresholds[1] / ceiling, thresholds[2] / ceiling, 1]
  return (
    <div
      className="pollutant-scale-track"
      role="img"
      aria-label="Pollutant level on reference scale"
    >
      <span
        className="pollutant-scale-fill"
        style={{
          background: `linear-gradient(90deg, #6a9f7f ${stops[1] * 100}%, #c4b35a ${stops[2] * 100}%, #c4875e ${stops[3] * 100}%, #a65d52 100%)`,
        }}
      />
      {marker !== null ? (
        <span className="pollutant-scale-marker" style={{ left: `${marker}%` }} />
      ) : null}
    </div>
  )
}