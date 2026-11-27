import { describe, expect, it } from 'vitest'
import {
  coordinatesMatchCity,
  findNearestPresetCity,
  findPresetCityByName,
  isValidCoordinate,
  searchPresetCities,
} from '@/lib/data/location'
import { CITIES } from '@/lib/cities'

describe('location helpers', () => {
  it('validates coordinates', () => {
    expect(isValidCoordinate(28.6, 77.2)).toBe(true)
    expect(isValidCoordinate(120, 10)).toBe(false)
    expect(isValidCoordinate(Number.NaN, 10)).toBe(false)
  })

  it('matches preset city coordinates within tolerance', () => {
    const delhi = CITIES[0]
    expect(coordinatesMatchCity(delhi, delhi.latitude + 0.01, delhi.longitude - 0.01)).toBe(true)
    expect(coordinatesMatchCity(delhi, delhi.latitude + 1, delhi.longitude)).toBe(false)
  })

  it('finds preset cities by name and query', () => {
    expect(findPresetCityByName('bengaluru')?.name).toBe('Bengaluru')
    expect(searchPresetCities('mum', 4).map((city) => city.name)).toContain('Mumbai')
  })

  it('finds the nearest preset city', () => {
    const delhi = findNearestPresetCity(28.61, 77.21)
    expect(delhi?.name).toBe('New Delhi')
  })
})
