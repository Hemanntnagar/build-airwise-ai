import { describe, expect, it } from 'vitest'
import { calculateCommuteExposure, calculateOutdoorExposure } from '@/lib/exposure'

describe('calculateOutdoorExposure', () => {
  it('increases index with higher AQI and longer outdoor minutes', () => {
    const low = calculateOutdoorExposure({
      aqi: 50,
      outdoorMinutes: 30,
      activityLevel: 'low',
      householdFocusCount: 0,
    })
    const high = calculateOutdoorExposure({
      aqi: 200,
      outdoorMinutes: 120,
      activityLevel: 'high',
      householdFocusCount: 2,
    })
    expect(high.index).toBeGreaterThan(low.index)
    expect(high.band).toBe('severe')
  })

  it('clamps invalid and extreme inputs deterministically', () => {
    const result = calculateOutdoorExposure({
      aqi: Number.NaN,
      outdoorMinutes: -40,
      activityLevel: 'moderate',
      householdFocusCount: -2,
    })
    expect(result.index).toBeGreaterThanOrEqual(0)
    expect(result.explanation).toContain('0 planned outdoor minutes')
  })

  it('caps AQI contribution at 500', () => {
    const a = calculateOutdoorExposure({
      aqi: 600,
      outdoorMinutes: 60,
      activityLevel: 'moderate',
      householdFocusCount: 0,
    })
    const b = calculateOutdoorExposure({
      aqi: 900,
      outdoorMinutes: 60,
      activityLevel: 'moderate',
      householdFocusCount: 0,
    })
    expect(a.index).toBe(b.index)
  })
})

describe('calculateCommuteExposure', () => {
  it('ranks walking higher exposure than EV at the same distance', () => {
    const walk = calculateCommuteExposure({
      distanceKm: 5,
      tripsPerWeek: 5,
      occupancy: 1,
      mode: 'walk',
      aqi: 120,
    })
    const ev = calculateCommuteExposure({
      distanceKm: 5,
      tripsPerWeek: 5,
      occupancy: 1,
      mode: 'ev',
      aqi: 120,
    })
    expect(walk.weeklyIndex).toBeGreaterThan(ev.weeklyIndex)
  })

  it('returns zero indices for zero distance or trips', () => {
    const result = calculateCommuteExposure({
      distanceKm: 0,
      tripsPerWeek: 0,
      occupancy: 0,
      mode: 'car',
      aqi: 168,
    })
    expect(result.weeklyIndex).toBe(0)
    expect(result.perTripIndex).toBe(0)
  })
})
