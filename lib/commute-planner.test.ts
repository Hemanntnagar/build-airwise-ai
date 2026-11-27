import { describe, expect, it } from 'vitest'
import { planGreenCommute } from '@/lib/commute-planner'

const base = {
  distanceKm: 10,
  tripsPerWeek: 10,
  occupancy: 1,
  currentMode: 'car' as const,
}

describe('planGreenCommute', () => {
  it('prioritizes lower exposure over emissions when AQI is severe', () => {
    const plan = planGreenCommute({ ...base, aqi: 180 })
    expect(plan.safetyFirst).toBe(true)
    const top = plan.affordableAlternatives[0]
    expect(top?.safetyCaution).toBeTruthy()
    expect(plan.headline).toMatch(/Safety-first/i)
  })

  it('ranks by emissions when air is moderate', () => {
    const plan = planGreenCommute({ ...base, aqi: 55 })
    expect(plan.safetyFirst).toBe(false)
    const top = plan.affordableAlternatives[0]
    expect(top?.mode === 'walk' || top?.mode === 'cycle').toBe(true)
  })

  it('builds chart rows for current and affordable alternatives', () => {
    const plan = planGreenCommute({ ...base, aqi: 90 })
    expect(plan.comparisonChart.length).toBeGreaterThanOrEqual(2)
    expect(plan.comparisonChart.every((row) => row.emissionsKg >= 0)).toBe(true)
  })

  it('handles invalid numeric inputs via shared sanitizers', () => {
    const plan = planGreenCommute({
      distanceKm: Number.NaN,
      tripsPerWeek: -1,
      occupancy: 0,
      currentMode: 'car',
      aqi: null,
    })
    expect(plan.current.weeklyEmissionsKg).toBe(0)
    expect(plan.affordableAlternatives.length).toBeGreaterThan(0)
  })
})
