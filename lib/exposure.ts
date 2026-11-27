import type { TransportMode } from '@/lib/types'
import {
  clampAqi,
  clampNonNegativeFinite,
  clampOccupancy,
  clampOutdoorMinutes,
} from '@/lib/calculations/sanitize'
import { isSeverePollution } from '@/lib/calculations/aqi-thresholds'

/**
 * Illustrative relative exposure multipliers per passenger-km by commute mode.
 * Higher values approximate closer contact with traffic-related pollution (not a dose model).
 * Reference framing: HEI / urban travel exposure reviews — used here for ordering alternatives only.
 */
export const COMMUTE_EXPOSURE_FACTOR_PER_KM: Record<TransportMode, number> = {
  walk: 1.35,
  cycle: 1.2,
  motorcycle: 1.05,
  car: 0.55,
  carpool: 0.55,
  transit: 0.7,
  ev: 0.5,
}

const ACTIVITY_INHALATION_MULTIPLIER = {
  low: 1,
  moderate: 1.25,
  high: 1.55,
} as const

export type OutdoorExposureInput = {
  aqi: number | null
  outdoorMinutes: number
  activityLevel: keyof typeof ACTIVITY_INHALATION_MULTIPLIER
  householdFocusCount: number
}

export type OutdoorExposureResult = {
  /** Unitless planning index (higher ≈ more relative outdoor exposure). Not a health dose. */
  index: number
  band: 'low' | 'moderate' | 'elevated' | 'severe'
  explanation: string
}

function householdFocusMultiplier(count: number): number {
  const safe = clampNonNegativeFinite(count, 0)
  return 1 + Math.min(0.45, safe * 0.12)
}

function aqiExposureScalar(aqi: number | null): number {
  const safe = clampAqi(aqi)
  if (safe === null) return 1.15
  return safe / 50
}

/**
 * Estimates a relative outdoor exposure index from ambient AQI, duration, exertion, and household focus.
 */
export function calculateOutdoorExposure(input: OutdoorExposureInput): OutdoorExposureResult {
  const minutes = clampOutdoorMinutes(input.outdoorMinutes)
  const activity =
    ACTIVITY_INHALATION_MULTIPLIER[input.activityLevel] ?? ACTIVITY_INHALATION_MULTIPLIER.moderate
  const household = householdFocusMultiplier(input.householdFocusCount)
  const aqiScalar = aqiExposureScalar(input.aqi)
  const hours = minutes / 60
  const index = Number((aqiScalar * hours * activity * household * 100).toFixed(2))

  let band: OutdoorExposureResult['band'] = 'low'
  if (index >= 120 || isSeverePollution(input.aqi)) band = 'severe'
  else if (index >= 70) band = 'elevated'
  else if (index >= 35) band = 'moderate'

  const aqiText =
    input.aqi === null
      ? 'without a current AQI reading'
      : `at US AQI ${clampAqi(input.aqi)}`
  const explanation = `Illustrative index ${index} for ${minutes} planned outdoor minutes ${aqiText}, ${input.activityLevel} activity, and household focus settings. Not a personal dose or medical risk score.`

  return { index, band, explanation }
}

export type CommuteExposureInput = {
  distanceKm: number
  tripsPerWeek: number
  occupancy: number
  mode: TransportMode
  aqi: number | null
}

export type CommuteExposureResult = {
  weeklyIndex: number
  perTripIndex: number
  factorPerKm: number
  explanation: string
}

/**
 * Relative commute exposure index using mode proximity factors and ambient AQI.
 */
export function calculateCommuteExposure(input: CommuteExposureInput): CommuteExposureResult {
  const distance = clampNonNegativeFinite(input.distanceKm)
  const trips = clampNonNegativeFinite(input.tripsPerWeek)
  const occupancy = clampOccupancy(input.occupancy)
  const modeFactor = COMMUTE_EXPOSURE_FACTOR_PER_KM[input.mode]
  const sharedFactor = input.mode === 'transit' ? modeFactor : modeFactor / occupancy
  const aqiScalar = aqiExposureScalar(input.aqi)
  const perTripIndex = Number((distance * sharedFactor * aqiScalar * 10).toFixed(2))
  const weeklyIndex = Number((perTripIndex * trips).toFixed(2))
  const explanation = `Illustrative commute exposure index ${weeklyIndex}/week (${perTripIndex} per one-way trip) for ${input.mode} over ${distance} km; scales with ambient AQI only, not a route model.`

  return {
    weeklyIndex,
    perTripIndex,
    factorPerKm: Number(sharedFactor.toFixed(4)),
    explanation,
  }
}