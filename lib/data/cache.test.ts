import { afterEach, describe, expect, it } from 'vitest'
import {
  buildReadingCacheKey,
  clearReadingCache,
  getCachedReading,
  setCachedReading,
} from '@/lib/data/cache'
import { createFallbackReading } from '@/lib/data/fallback'
import { CITIES } from '@/lib/cities'

afterEach(() => {
  clearReadingCache()
})

describe('reading cache', () => {
  it('stores and returns readings before TTL expires', () => {
    const key = buildReadingCacheKey(CITIES[0].latitude, CITIES[0].longitude)
    const reading = createFallbackReading(CITIES[0])
    setCachedReading(key, reading, 60_000, 1_000)

    expect(getCachedReading(key, 1_500)).toEqual(reading)
  })

  it('expires cached readings after TTL', () => {
    const key = buildReadingCacheKey(CITIES[1].latitude, CITIES[1].longitude)
    const reading = createFallbackReading(CITIES[1])
    setCachedReading(key, reading, 1_000, 1_000)

    expect(getCachedReading(key, 2_500)).toBeNull()
  })
})
