import { OPEN_METEO_GEOCODING_BASE } from '@/lib/data/constants'
import { fetchJson } from '@/lib/data/fetch-json'
import {
  cityFromGeocodingResult,
  openMeteoGeocodingResponseSchema,
  type GeocodingResult,
} from '@/lib/data/schemas'
import type { City } from '@/lib/types'

export function buildGeocodingSearchUrl(query: string, count = 8): string {
  const params = new URLSearchParams({
    name: query.trim(),
    count: String(count),
    language: 'en',
    format: 'json',
  })
  return `${OPEN_METEO_GEOCODING_BASE}?${params.toString()}`
}

export async function searchOpenMeteoCities(
  query: string,
  count = 8,
): Promise<{ ok: true; results: City[] } | { ok: false; reason: string }> {
  const normalized = query.trim()
  if (normalized.length < 2) {
    return { ok: true, results: [] }
  }

  const response = await fetchJson<unknown>(buildGeocodingSearchUrl(normalized, count))
  if (!response.ok) {
    return { ok: false, reason: 'Geocoding upstream request failed' }
  }

  const parsed = openMeteoGeocodingResponseSchema.safeParse(response.data)
  if (!parsed.success) {
    return { ok: false, reason: 'Geocoding upstream response failed validation' }
  }

  const results = (parsed.data.results ?? []).map(cityFromGeocodingResult)
  return { ok: true, results }
}

export function geocodingResultToCity(result: GeocodingResult): City {
  return cityFromGeocodingResult(result)
}
