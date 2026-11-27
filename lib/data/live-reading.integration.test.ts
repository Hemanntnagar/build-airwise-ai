import { afterEach, describe, expect, it, vi } from 'vitest'
import { clearReadingCache } from '@/lib/data/cache'
import { loadLiveAirReading } from '@/lib/data/live-reading'
import { CITIES } from '@/lib/cities'

afterEach(() => {
  clearReadingCache()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('loadLiveAirReading', () => {
  it('composes live readings from validated upstream responses', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input)
        if (url.includes('air-quality-api.open-meteo.com')) {
          return new Response(
            JSON.stringify({
              current: {
                time: '2026-01-10T12:00',
                us_aqi: 95,
                pm2_5: 24.1,
                pm10: 40,
                ozone: 20,
                nitrogen_dioxide: 21,
                carbon_monoxide: 210,
                sulphur_dioxide: 4,
              },
              hourly: {
                time: ['2026-01-10T12:00', '2026-01-10T13:00'],
                us_aqi: [95, 102],
              },
            }),
          )
        }
        return new Response(
          JSON.stringify({
            current: {
              temperature_2m: 23,
              relative_humidity_2m: 46,
              wind_speed_10m: 8,
            },
          }),
        )
      }),
    )

    const first = await loadLiveAirReading(CITIES[3])
    expect(first.ok).toBe(true)
    if (first.ok) {
      expect(first.cacheHit).toBe(false)
      expect(first.reading.isDemo).toBe(false)
      expect(first.reading.aqi).toBe(95)
    }

    const second = await loadLiveAirReading(CITIES[3])
    expect(second.ok).toBe(true)
    if (second.ok) {
      expect(second.cacheHit).toBe(true)
    }
  })

  it('fails gracefully when upstream responses are invalid', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify({ unexpected: true }))),
    )

    const result = await loadLiveAirReading(CITIES[0])
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.reason.length).toBeGreaterThan(0)
    }
  })
})
