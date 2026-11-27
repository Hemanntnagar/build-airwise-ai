import { CITIES } from '@/lib/cities'
import type { City } from '@/lib/types'

const COORDINATE_MATCH_TOLERANCE = 0.02

export function isValidCoordinate(latitude: number, longitude: number): boolean {
  return (
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
  )
}

export function coordinatesMatchCity(city: City, latitude: number, longitude: number): boolean {
  return (
    Math.abs(latitude - city.latitude) <= COORDINATE_MATCH_TOLERANCE &&
    Math.abs(longitude - city.longitude) <= COORDINATE_MATCH_TOLERANCE
  )
}

export function findPresetCityByName(name: string | null | undefined): City | undefined {
  if (!name) return undefined
  const normalized = name.trim().toLowerCase()
  return CITIES.find((city) => city.name.toLowerCase() === normalized)
}

export function findNearestPresetCity(latitude: number, longitude: number): City | undefined {
  let nearest: City | undefined
  let bestDistance = Number.POSITIVE_INFINITY

  for (const city of CITIES) {
    const distance =
      (latitude - city.latitude) ** 2 + (longitude - city.longitude) ** 2
    if (distance < bestDistance) {
      bestDistance = distance
      nearest = city
    }
  }

  return nearest
}

export function searchPresetCities(query: string, limit = 8): City[] {
  const normalized = query.trim().toLowerCase()
  if (!normalized) return [...CITIES]

  return CITIES.filter(
    (city) =>
      city.name.toLowerCase().includes(normalized) ||
      city.region.toLowerCase().includes(normalized),
  ).slice(0, limit)
}