import { describe, expect, it } from 'vitest'
import { composeLiveAirReading, readingHasLiveMeasurements } from '@/lib/data/compose-reading'
import { CITIES } from '@/lib/cities'

const airFixture = {
  current: {
    time: '2026-01-10T12:00',
    us_aqi: 118,
    pm2_5: 34.2,
    pm10: 56,
    ozone: 40,
    nitrogen_dioxide: 28,
    carbon_monoxide: 320,
    sulphur_dioxide: 6,
  },
  hourly: {
    time: ['2026-01-10T11:00', '2026-01-10T12:00', '2026-01-10T13:00'],
    us_aqi: [94, 118, 132],
  },
}

const weatherFixture = {
  current: {
    temperature_2m: 21.5,
    relative_humidity_2m: 54,
    wind_speed_10m: 6.2,
  },
}

describe('composeLiveAirReading', () => {
  it('merges validated air and weather payloads into a live reading', () => {
    const reading = composeLiveAirReading({
      city: CITIES[0],
      air: airFixture,
      weather: weatherFixture,
    })

    expect(reading.isDemo).toBe(false)
    expect(reading.aqiStandard).toBe('US_AQI')
    expect(reading.aqi).toBe(118)
    expect(reading.temperature).toBe(21.5)
    expect(reading.forecastAvailable).toBe(true)
    expect(reading.hourly.length).toBeGreaterThan(0)
    expect(reading.pollutants.length).toBe(6)
    expect(reading.source).toContain('Open-Meteo')
  })

  it('detects when live measurements are missing', () => {
    expect(readingHasLiveMeasurements({ aqi: null, pm25: null })).toBe(false)
    expect(readingHasLiveMeasurements({ aqi: 60, pm25: null })).toBe(true)
  })
})
