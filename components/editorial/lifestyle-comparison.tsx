'use client'

import type { TransportMode } from '@/lib/emissions'
import { TRANSPORT_MODE_LABELS } from '@/lib/emissions'

type LifestyleComparisonProps = {
  currentMode: TransportMode
  alternativeMode: TransportMode
  currentDailyKg: number
  alternativeDailyKg: number
  weeklyDeltaKg: number
}

export function LifestyleComparison({
  currentMode,
  alternativeMode,
  currentDailyKg,
  alternativeDailyKg,
  weeklyDeltaKg,
}: LifestyleComparisonProps) {
  const max = Math.max(currentDailyKg, alternativeDailyKg, 0.01)
  const currentPct = Math.round((currentDailyKg / max) * 100)
  const altPct = Math.round((alternativeDailyKg / max) * 100)
  const savings = weeklyDeltaKg >= 0

  return (
    <div className="lifestyle-compare" aria-label="Current commute versus sustainable alternative">
      <p className="lifestyle-compare-intro">
        Compare what you do today with one deliberate shift. Bars show illustrative weekday CO₂e —
        not a verdict on your choices.
      </p>
      <div className="lifestyle-columns">
        <article className="lifestyle-column lifestyle-column--current">
          <span className="lifestyle-column-label">Now</span>
          <strong>{TRANSPORT_MODE_LABELS[currentMode]}</strong>
          <div className="lifestyle-meter" role="presentation">
            <span
              className="lifestyle-meter-fill lifestyle-meter-fill--current"
              style={{ width: `${currentPct}%` }}
            />
          </div>
          <span className="lifestyle-stat">
            <b>{currentDailyKg.toFixed(2)}</b> kg CO₂e / day
          </span>
        </article>
        <article className="lifestyle-column lifestyle-column--alt">
          <span className="lifestyle-column-label">If you switched</span>
          <strong>{TRANSPORT_MODE_LABELS[alternativeMode]}</strong>
          <div className="lifestyle-meter" role="presentation">
            <span
              className="lifestyle-meter-fill lifestyle-meter-fill--alt"
              style={{ width: `${altPct}%` }}
            />
          </div>
          <span className="lifestyle-stat">
            <b>{alternativeDailyKg.toFixed(2)}</b> kg CO₂e / day
          </span>
        </article>
      </div>
      <p className="lifestyle-delta" role="status">
        {savings ? 'Weekly savings' : 'Weekly increase'}:{' '}
        <strong>{Math.abs(weeklyDeltaKg).toFixed(2)} kg</strong> CO₂e
      </p>
    </div>
  )
}