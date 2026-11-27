import { describe, expect, it } from 'vitest'
import { calculateEmissions, compareEmissionsScenarios } from '@/lib/emissions'

describe('calculateEmissions', () => {
  it('estimates weekly car emissions from distance and trips', () => {
    const result = calculateEmissions({
      distanceKm: 12,
      tripsPerWeek: 10,
      occupancy: 1,
      mode: 'car',
    })
    expect(result.weeklyKg).toBeCloseTo(23.04)
    expect(result.annualKg).toBeCloseTo(23.04 * 52)
  })

  it('shares a private vehicle across occupants and keeps walking at zero', () => {
    const shared = calculateEmissions({
      distanceKm: 10,
      tripsPerWeek: 5,
      occupancy: 2,
      mode: 'car',
    })
    const walking = calculateEmissions({
      distanceKm: 10,
      tripsPerWeek: 5,
      occupancy: 1,
      mode: 'walk',
    })
    expect(shared.factorKgPerKm).toBeCloseTo(0.096)
    expect(walking.weeklyKg).toBe(0)
  })

  it('does not divide public transit by vehicle occupancy', () => {
    const solo = calculateEmissions({
      distanceKm: 8,
      tripsPerWeek: 4,
      occupancy: 1,
      mode: 'transit',
    })
    const group = calculateEmissions({
      distanceKm: 8,
      tripsPerWeek: 4,
      occupancy: 4,
      mode: 'transit',
    })
    expect(solo.weeklyKg).toBeCloseTo(group.weeklyKg)
  })

  it('clamps invalid numbers to safe zeros', () => {
    const result = calculateEmissions({
      distanceKm: Number.NaN,
      tripsPerWeek: -3,
      occupancy: 0,
      mode: 'car',
    })
    expect(result.weeklyKg).toBe(0)
  })

  it('rejects invalid mode factors gracefully via zero distance', () => {
    const result = calculateEmissions({
      distanceKm: Number.POSITIVE_INFINITY,
      tripsPerWeek: 5,
      occupancy: 1,
      mode: 'car',
    })
    expect(result.weeklyKg).toBe(0)
  })

  it('compares what-if scenarios with a signed weekly delta', () => {
    const comparison = compareEmissionsScenarios(
      { distanceKm: 10, tripsPerWeek: 5, occupancy: 1, mode: 'car' },
      { distanceKm: 10, tripsPerWeek: 5, occupancy: 1, mode: 'walk' },
    )
    expect(comparison.weeklyDeltaKg).toBeGreaterThan(0)
    expect(comparison.explanation).toMatch(/Switching saves/)
  })
})
