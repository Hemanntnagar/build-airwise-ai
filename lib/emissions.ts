import { clampNonNegativeFinite, clampOccupancy } from '@/lib/calculations/sanitize'
import { TRANSPORT_MODES, type TransportMode } from '@/lib/types'

export { TRANSPORT_MODES }
export type { TransportMode }

/**
 * Illustrative well-to-wheel CO₂e intensity in kg per passenger-kilometer.
 * Simplified UK Government conversion-style factors for commute comparisons — not fleet-specific.
 */
export const ILLUSTRATIVE_EMISSION_FACTORS_KG_PER_PASSENGER_KM: Record<TransportMode, number> = {
  car: 0.192,
  motorcycle: 0.103,
  transit: 0.089,
  carpool: 0.192,
  walk: 0,
  cycle: 0,
  ev: 0.053,
} as const

/** @deprecated Internal alias — prefer ILLUSTRATIVE_EMISSION_FACTORS_KG_PER_PASSENGER_KM */
const illustrativeVehicleFactors = ILLUSTRATIVE_EMISSION_FACTORS_KG_PER_PASSENGER_KM

export const TRANSPORT_MODE_LABELS: Record<TransportMode, string> = {
  car: 'Private car',
  motorcycle: 'Motorcycle',
  transit: 'Public transit',
  carpool: 'Carpool',
  walk: 'Walking',
  cycle: 'Cycling',
  ev: 'Electric vehicle',
}

export const EMISSION_FACTOR_REFERENCE =
  'https://www.gov.uk/government/collections/government-conversion-factors-for-company-reporting'

export type EmissionsResult = {
  kgPerTrip: number
  weeklyKg: number
  annualKg: number
  weekdayAverageKg: number
  factorKgPerKm: number
}

/**
 * Deterministic weekly CO₂e estimate from distance, trip frequency, occupancy, and mode.
 * Negative or non-finite inputs are clamped; occupancy below 1 becomes 1.
 */
export function calculateEmissions(input: {
  distanceKm: number
  tripsPerWeek: number
  occupancy: number
  mode: TransportMode
}): EmissionsResult {
  const distance = clampNonNegativeFinite(input.distanceKm)
  const trips = clampNonNegativeFinite(input.tripsPerWeek)
  const occupancy = clampOccupancy(input.occupancy)
  const vehicleFactor = illustrativeVehicleFactors[input.mode]
  const perPassengerFactor = input.mode === 'transit' ? vehicleFactor : vehicleFactor / occupancy
  const weekly = distance * trips * perPassengerFactor
  const kgPerTrip = distance * perPassengerFactor
  return {
    kgPerTrip: Number(kgPerTrip.toFixed(4)),
    weeklyKg: Number(weekly.toFixed(4)),
    annualKg: Number((weekly * 52).toFixed(4)),
    weekdayAverageKg: Number((weekly / 5).toFixed(4)),
    factorKgPerKm: Number(perPassengerFactor.toFixed(6)),
  }
}

/** Side-by-side emissions for what-if comparisons (current vs one alternative). */
export function compareEmissionsScenarios(
  base: Parameters<typeof calculateEmissions>[0],
  alternative: Parameters<typeof calculateEmissions>[0],
): {
  current: EmissionsResult
  alternative: EmissionsResult
  weeklyDeltaKg: number
  explanation: string
} {
  const current = calculateEmissions(base)
  const alt = calculateEmissions(alternative)
  const weeklyDeltaKg = Number((current.weeklyKg - alt.weeklyKg).toFixed(4))
  const explanation =
    weeklyDeltaKg >= 0
      ? `Switching saves about ${weeklyDeltaKg.toFixed(2)} kg CO₂e per week versus current behavior.`
      : `The alternative would add about ${Math.abs(weeklyDeltaKg).toFixed(2)} kg CO₂e per week versus current behavior.`
  return { current, alternative: alt, weeklyDeltaKg, explanation }
}
