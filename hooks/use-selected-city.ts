'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  clearSelectedCity,
  defaultSelectedCity,
  loadSelectedCity,
  saveSelectedCity,
} from '@/lib/city/storage'
import type { City } from '@/lib/types'

export function useSelectedCity() {
  const [selectedCity, setSelectedCityState] = useState(defaultSelectedCity)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    setSelectedCityState(loadSelectedCity())
    setHydrated(true)
  }, [])

  const setSelectedCity = useCallback((city: City) => {
    setSelectedCityState(city)
    saveSelectedCity(city)
  }, [])

  const resetSelectedCity = useCallback(() => {
    clearSelectedCity()
    const next = defaultSelectedCity()
    setSelectedCityState(next)
    saveSelectedCity(next)
  }, [])

  return { selectedCity, setSelectedCity, resetSelectedCity, hydrated }
}