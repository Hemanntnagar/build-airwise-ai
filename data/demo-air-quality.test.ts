import { describe, expect, it } from 'vitest'
import {
  DEMO_DATA_LABEL,
  DEMO_SOURCE_LABEL,
  createDemoReading,
  createDemoReadings,
} from '@/data/demo-air-quality'
import { CITIES } from '@/lib/cities'
import { NAV_ITEMS } from '@/lib/navigation'
import { createRecommendations } from '@/lib/recommendations'

describe('demo air quality data', () => {
  it('labels every sample city as demo data', () => {
    const readings = createDemoReadings()
    expect(readings).toHaveLength(CITIES.length)
    for (const reading of readings) {
      expect(reading.isDemo).toBe(true)
      expect(reading.source.startsWith(DEMO_DATA_LABEL)).toBe(true)
      expect(reading.source).toBe(DEMO_SOURCE_LABEL)
      expect(reading.updatedAt).toBeNull()
      expect(reading.aqi).not.toBeNull()
      expect(reading.aqiStandard).toBe('US_AQI')
      expect(reading.forecastAvailable).toBe(true)
      expect(reading.pollutants.length).toBeGreaterThan(0)
      expect(reading.hourly.length).toBeGreaterThan(0)
    }
  })

  it('uses a higher sample AQI for New Delhi than Bengaluru', () => {
    const delhi = createDemoReading(CITIES[0])
    const bengaluru = createDemoReading(CITIES[3])
    expect(delhi.city.name).toBe('New Delhi')
    expect(delhi.aqi).toBe(168)
    expect(bengaluru.aqi).toBe(67)
    expect(delhi.pm25).toBeGreaterThan(bengaluru.pm25 ?? 0)
  })
})

describe('navigation', () => {
  it('exposes unique dashboard sections for the sidebar', () => {
    const labels = NAV_ITEMS.map((item) => item.label)
    expect(new Set(labels).size).toBe(labels.length)
    expect(labels).toContain('Overview')
    expect(labels).toContain('Settings')
    expect(NAV_ITEMS.every((item) => item.sectionId.length > 0)).toBe(true)
  })
})

describe('createRecommendations', () => {
  it('raises priority when the sample reading is unhealthy', () => {
    const severe = createRecommendations(168, 22)
    const calm = createRecommendations(42, 22)
    expect(severe[0]?.priority).toBe('High')
    expect(severe[0]?.title).toContain('low-exposure')
    expect(calm[0]?.priority).toBe('Medium')
    expect(severe).toHaveLength(4)
    expect(severe[3]?.title).toMatch(/indoors|low-exposure/i)
    expect(severe[3]?.explanation).toMatch(/Severe pollution/)
  })
})
