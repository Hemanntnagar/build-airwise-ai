'use client'

import { useCallback, useSyncExternalStore } from 'react'
import {
  clearSelectedCity,
  defaultSelectedCity,
  loadSelectedCity,
  saveSelectedCity,
  SELECTED_CITY_STORAGE_KEY,
} from '@/lib/city/storage'
import type { City } from '@/lib/types'

const CITY_EVENT = 'airwise-selected-city-change'

let snapshotKey: string | undefined
let snapshotCity: City = defaultSelectedCity()

function subscribe(onStoreChange: () => void) {
  window.addEventListener(CITY_EVENT, onStoreChange)
  window.addEventListener('storage', onStoreChange)
  return () => {
    window.removeEventListener(CITY_EVENT, onStoreChange)
    window.removeEventListener('storage', onStoreChange)
  }
}

function readSelectedCitySnapshot(): City {
  const raw =
    typeof window !== 'undefined' ? window.localStorage.getItem(SELECTED_CITY_STORAGE_KEY) : null
  const key = raw ?? '__default__'
  if (key === snapshotKey) return snapshotCity
  snapshotKey = key
  snapshotCity = loadSelectedCity()
  return snapshotCity
}

function publishCityChange(next: City) {
  snapshotKey = JSON.stringify(next)
  snapshotCity = next
  window.dispatchEvent(new Event(CITY_EVENT))
}

export function useSelectedCity() {
  const selectedCity = useSyncExternalStore(
    subscribe,
    readSelectedCitySnapshot,
    defaultSelectedCity,
  )
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  )

  const setSelectedCity = useCallback((city: City) => {
    saveSelectedCity(city)
    publishCityChange(city)
  }, [])

  const resetSelectedCity = useCallback(() => {
    clearSelectedCity()
    const next = defaultSelectedCity()
    saveSelectedCity(next)
    publishCityChange(next)
  }, [])

  return { selectedCity, setSelectedCity, resetSelectedCity, hydrated }
}
