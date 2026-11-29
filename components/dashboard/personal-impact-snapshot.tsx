'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import { calculateEmissions, compareEmissionsScenarios, TRANSPORT_MODE_LABELS } from '@/lib/emissions'
import type { LifestyleProfile } from '@/lib/profile/schemas'
import type { AirReading, TransportMode } from '@/lib/types'

const DEFAULT_DISTANCE_KM = 10
const DEFAULT_TRIPS = 10

type PersonalImpactSnapshotProps = {
  reading: AirReading
  profile: LifestyleProfile
  onOpenSimulator?: () => void
}

export function PersonalImpactSnapshot({
  reading,
  profile,
  onOpenSimulator,
}: PersonalImpactSnapshotProps) {
  const insight = useMemo(() => {
    const currentMode = profile.commuteMode
    const alternativeMode: TransportMode = currentMode === 'transit' ? 'cycle' : 'transit'
    const current = calculateEmissions({
      distanceKm: DEFAULT_DISTANCE_KM,
      tripsPerWeek: DEFAULT_TRIPS,
      occupancy: 1,
      mode: currentMode,
    })
    const whatIf = compareEmissionsScenarios(
      { distanceKm: DEFAULT_DISTANCE_KM, tripsPerWeek: DEFAULT_TRIPS, occupancy: 1, mode: currentMode },
      { distanceKm: DEFAULT_DISTANCE_KM, tripsPerWeek: DEFAULT_TRIPS, occupancy: 1, mode: alternativeMode },
    )
    return {
      currentMode,
      alternativeMode,
      currentWeekly: current.weeklyKg,
      weeklyDelta: whatIf.weeklyDeltaKg,
      explanation: whatIf.explanation,
    }
  }, [profile.commuteMode])

  return (
    <aside className="impact-snapshot" aria-labelledby="impact-snapshot-heading">
      <header>
        <p className="eyebrow editorial-eyebrow">Your footprint</p>
        <h2 id="impact-snapshot-heading">Commute at a glance</h2>
      </header>
      <p className="impact-snapshot-copy">
        Based on your profile ({TRANSPORT_MODE_LABELS[insight.currentMode]} · ~{DEFAULT_DISTANCE_KM} km ·{' '}
        {DEFAULT_TRIPS} trips/week), illustrative CO₂e is about{' '}
        <strong>{insight.currentWeekly.toFixed(1)} kg/week</strong>.
        {insight.weeklyDelta >= 0.05 ? (
          <>
            {' '}
            Shifting to {TRANSPORT_MODE_LABELS[insight.alternativeMode]} could save roughly{' '}
            <strong>{insight.weeklyDelta.toFixed(1)} kg/week</strong> when air allows.
          </>
        ) : null}
      </p>
      {reading.aqi !== null && reading.aqi > 150 ? (
        <p className="impact-snapshot-caution">
          Current US AQI {reading.aqi}: exposure reduction outweighs emissions swaps today.
        </p>
      ) : null}
      <p className="impact-snapshot-foot">{insight.explanation}</p>
      {onOpenSimulator ? (
        <button type="button" className="text-action impact-snapshot-link" onClick={onOpenSimulator}>
          Open green commute simulator
        </button>
      ) : (
        <Link className="text-action impact-snapshot-link" href="/dashboard?view=simulator">
          Open green commute simulator
        </Link>
      )}
    </aside>
  )
}