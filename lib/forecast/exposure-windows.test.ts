import { describe, expect, it } from 'vitest'
import { findLowerExposureWindows } from '@/lib/forecast/exposure-windows'

describe('findLowerExposureWindows', () => {
  it('returns contiguous spans at or below threshold', () => {
    const hourly = [
      { time: '2026-01-01T08:00:00', aqi: 85 },
      { time: '2026-01-01T09:00:00', aqi: 78 },
      { time: '2026-01-01T10:00:00', aqi: 92 },
      { time: '2026-01-01T11:00:00', aqi: 130 },
      { time: '2026-01-01T12:00:00', aqi: 88 },
      { time: '2026-01-01T13:00:00', aqi: 82 },
    ]

    const windows = findLowerExposureWindows(hourly, { maxAqi: 100, minHours: 2 })
    expect(windows).toHaveLength(2)
    expect(windows[0].hourCount).toBe(3)
    expect(windows[1].hourCount).toBe(2)
    expect(windows[0].avgAqi).toBeLessThanOrEqual(92)
  })

  it('ignores single-hour dips shorter than minHours', () => {
    const hourly = [
      { time: '2026-01-01T08:00:00', aqi: 70 },
      { time: '2026-01-01T09:00:00', aqi: 140 },
    ]
    expect(findLowerExposureWindows(hourly, { minHours: 2 })).toHaveLength(0)
  })
})