import { READING_CACHE_TTL_MS } from '@/lib/data/constants'
import type { ValidatedAirReading } from '@/lib/data/schemas'

type CacheEntry = {
  reading: ValidatedAirReading
  expiresAt: number
}

const readingCache = new Map<string, CacheEntry>()

export function buildReadingCacheKey(latitude: number, longitude: number): string {
  return `${latitude.toFixed(4)},${longitude.toFixed(4)}`
}

export function getCachedReading(key: string, now = Date.now()): ValidatedAirReading | null {
  const entry = readingCache.get(key)
  if (!entry) return null
  if (entry.expiresAt <= now) {
    readingCache.delete(key)
    return null
  }
  return entry.reading
}

export function setCachedReading(
  key: string,
  reading: ValidatedAirReading,
  ttlMs = READING_CACHE_TTL_MS,
  now = Date.now(),
): void {
  readingCache.set(key, { reading, expiresAt: now + ttlMs })
}

export function clearReadingCache(): void {
  readingCache.clear()
}
