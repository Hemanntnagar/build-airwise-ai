import { describe, expect, it } from 'vitest'
import { buildPollutantSnapshots, classifyPollutantLevel } from '@/lib/data/pollutants'
import { createDemoReading } from '@/data/demo-air-quality'
import { CITIES } from '@/lib/cities'

describe('pollutant classification', () => {
  it('classifies pollutant levels using thresholds', () => {
    expect(classifyPollutantLevel(8, [12, 35, 55])).toBe('low')
    expect(classifyPollutantLevel(20, [12, 35, 55])).toBe('moderate')
    expect(classifyPollutantLevel(80, [12, 35, 55])).toBe('very_high')
    expect(classifyPollutantLevel(null, [12, 35, 55])).toBe('unavailable')
  })

  it('builds pollutant snapshots for dashboard visualization', () => {
    const reading = createDemoReading(CITIES[0])
    const snapshots = buildPollutantSnapshots(reading)
    expect(snapshots).toHaveLength(6)
    expect(snapshots.every((item) => item.level !== undefined)).toBe(true)
    expect(reading.pollutants[0]?.key).toBe('pm25')
  })
})
