import { fetchOpenMeteoAirQuality } from '@/lib/data/adapters/open-meteo-air'
import { fetchOpenMeteoWeather } from '@/lib/data/adapters/open-meteo-weather'
import {
  buildReadingCacheKey,
  getCachedReading,
  setCachedReading,
} from '@/lib/data/cache'
import { composeLiveAirReading, readingHasLiveMeasurements } from '@/lib/data/compose-reading'
import type { ValidatedAirReading } from '@/lib/data/schemas'
import type { City } from '@/lib/types'

export type LiveReadingResult =
  | { ok: true; reading: ValidatedAirReading; cacheHit: boolean }
  | { ok: false; reason: string }

export async function loadLiveAirReading(city: City): Promise<LiveReadingResult> {
  const cacheKey = buildReadingCacheKey(city.latitude, city.longitude)
  const cached = getCachedReading(cacheKey)
  if (cached) {
    return { ok: true, reading: { ...cached, city }, cacheHit: true }
  }

  const [airResult, weatherResult] = await Promise.all([
    fetchOpenMeteoAirQuality(city.latitude, city.longitude),
    fetchOpenMeteoWeather(city.latitude, city.longitude),
  ])

  if (!airResult.ok) return { ok: false, reason: airResult.reason }
  if (!weatherResult.ok) return { ok: false, reason: weatherResult.reason }

  const reading = composeLiveAirReading({
    city,
    air: airResult.payload,
    weather: weatherResult.payload,
  })

  if (!readingHasLiveMeasurements(reading)) {
    return { ok: false, reason: 'No current measurements returned for this location' }
  }

  setCachedReading(cacheKey, reading)
  return { ok: true, reading, cacheHit: false }
}