import { CITIES } from '@/lib/cities'
import { citySchema } from '@/lib/data/schemas'
import type { City } from '@/lib/types'

export const SELECTED_CITY_STORAGE_KEY = 'airwise:selected-city'

function canUseStorage(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
}

export function defaultSelectedCity(): City {
  return CITIES[0]
}

export function loadSelectedCity(): City {
  if (!canUseStorage()) return defaultSelectedCity()
  try {
    const raw = window.localStorage.getItem(SELECTED_CITY_STORAGE_KEY)
    if (!raw) return defaultSelectedCity()
    const parsed = citySchema.safeParse(JSON.parse(raw))
    return parsed.success ? parsed.data : defaultSelectedCity()
  } catch {
    return defaultSelectedCity()
  }
}

export function saveSelectedCity(city: City): void {
  if (!canUseStorage()) return
  const parsed = citySchema.safeParse(city)
  if (!parsed.success) return
  window.localStorage.setItem(SELECTED_CITY_STORAGE_KEY, JSON.stringify(parsed.data))
}

export function clearSelectedCity(): void {
  if (!canUseStorage()) return
  window.localStorage.removeItem(SELECTED_CITY_STORAGE_KEY)
}
