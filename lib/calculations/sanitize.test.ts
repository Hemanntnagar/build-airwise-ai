import { describe, expect, it } from 'vitest'
import {
  clampAqi,
  clampNonNegativeFinite,
  clampOccupancy,
  clampOutdoorMinutes,
} from '@/lib/calculations/sanitize'

describe('calculation sanitizers', () => {
  it('clamps non-finite and negative numbers', () => {
    expect(clampNonNegativeFinite(Number.NaN, 3)).toBe(3)
    expect(clampNonNegativeFinite(-4)).toBe(0)
  })

  it('enforces minimum occupancy of 1', () => {
    expect(clampOccupancy(0)).toBe(1)
    expect(clampOccupancy(2.9)).toBe(2)
  })

  it('bounds outdoor minutes and AQI', () => {
    expect(clampOutdoorMinutes(999)).toBe(480)
    expect(clampAqi(900)).toBe(500)
    expect(clampAqi(Number.NaN)).toBeNull()
  })
})
