import { describe, expect, it } from 'vitest'
import {
  cityFromGeocodingResult,
  geocodingResultSchema,
  openMeteoAirResponseSchema,
} from '@/lib/data/schemas'

describe('data schemas', () => {
  it('validates Open-Meteo air payloads', () => {
    const parsed = openMeteoAirResponseSchema.safeParse({
      current: { us_aqi: 82, pm2_5: 22.4 },
      hourly: { time: ['2026-01-10T10:00'], us_aqi: [82] },
    })
    expect(parsed.success).toBe(true)
  })

  it('rejects malformed geocoding results', () => {
    const parsed = geocodingResultSchema.safeParse({ name: 'Delhi' })
    expect(parsed.success).toBe(false)
  })

  it('maps geocoding results to dashboard cities', () => {
    const city = cityFromGeocodingResult({
      id: 1,
      name: 'Delhi',
      latitude: 28.61,
      longitude: 77.23,
      country: 'India',
      admin1: 'Delhi',
    })
    expect(city.name).toBe('Delhi')
    expect(city.region).toBe('Delhi, India')
  })
})
