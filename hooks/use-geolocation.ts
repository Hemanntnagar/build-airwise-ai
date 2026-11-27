'use client'

import { useCallback, useState } from 'react'
import { findNearestPresetCity } from '@/lib/data/location'
import type { City } from '@/lib/types'

export type GeolocationState =
  | { status: 'idle' }
  | { status: 'pending' }
  | { status: 'denied'; message: string }
  | { status: 'error'; message: string }
  | { status: 'ready'; city: City; accuracyMeters?: number }

export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({ status: 'idle' })

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setState({
        status: 'error',
        message: 'Geolocation is not supported in this browser.',
      })
      return
    }

    setState({ status: 'pending' })

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords
        const nearest = findNearestPresetCity(latitude, longitude)
        const city: City = {
          name: nearest?.name ?? 'Your location',
          region: nearest?.region ?? 'Nearby area',
          latitude,
          longitude,
        }

        setState({
          status: 'ready',
          city,
          accuracyMeters: Number.isFinite(accuracy) ? accuracy : undefined,
        })
      },
      (error) => {
        const message =
          error.code === error.PERMISSION_DENIED
            ? 'Location permission was denied. Choose a city manually instead.'
            : 'Could not determine your location. Try again or choose a city manually.'
        setState({
          status: error.code === error.PERMISSION_DENIED ? 'denied' : 'error',
          message,
        })
      },
      { enableHighAccuracy: false, maximumAge: 5 * 60 * 1000, timeout: 12_000 },
    )
  }, [])

  const reset = useCallback(() => {
    setState({ status: 'idle' })
  }, [])

  return { state, requestLocation, reset }
}
