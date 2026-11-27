import { TRANSPORT_MODES, type TransportMode } from '@/lib/types'

export { TRANSPORT_MODES }
export type { TransportMode }

const illustrativeVehicleFactors: Record<TransportMode, number> = {
  car: 0.192,
  motorcycle: 0.103,
  transit: 0.089,
  carpool: 0.192,
  walk: 0,
  cycle: 0,
  ev: 0.053,
}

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

export function calculateEmissions(input: {
  distanceKm: number
  tripsPerWeek: number
  occupancy: number
  mode: TransportMode
}) {
  const distance = Number.isFinite(input.distanceKm) ? Math.max(0, input.distanceKm) : 0
  const trips = Number.isFinite(input.tripsPerWeek) ? Math.max(0, input.tripsPerWeek) : 0
  const occupancy = Number.isFinite(input.occupancy) ? Math.max(1, input.occupancy) : 1
  const vehicleFactor = illustrativeVehicleFactors[input.mode]
  const perPassengerFactor = input.mode === 'transit' ? vehicleFactor : vehicleFactor / occupancy
  const weekly = distance * trips * perPassengerFactor
  return {
    kgPerTrip: distance * perPassengerFactor,
    weeklyKg: weekly,
    annualKg: weekly * 52,
    weekdayAverageKg: weekly / 5,
    factorKgPerKm: perPassengerFactor,
  }
}
