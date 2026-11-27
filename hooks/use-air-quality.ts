'use client'

import { useEffect, useState } from 'react'
import { createDemoReading, DEMO_UNAVAILABLE_NOTICE } from '@/data/demo-air-quality'
import { airReadingSchema } from '@/lib/data/schemas'
import type { AirQualityLoadState, City } from '@/lib/types'

export function useAirQuality(city: City): AirQualityLoadState & { refresh: () => void } {
  const [reading, setReading] = useState(() => createDemoReading(city))
  const [loading, setLoading] = useState(true)
  const [liveError, setLiveError] = useState('')
  const [cacheHit, setCacheHit] = useState(false)
  const [usedFallback, setUsedFallback] = useState(true)
  const [requestId, setRequestId] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setLiveError('')
      setCacheHit(false)
      setUsedFallback(true)
      setReading(createDemoReading(city))

      try {
        const params = new URLSearchParams({
          lat: String(city.latitude),
          lon: String(city.longitude),
          city: city.name,
          region: city.region,
        })
        const response = await fetch(`/api/air-quality?${params.toString()}`, {
          cache: 'no-store',
        })
        if (!response.ok) throw new Error('Live reading unavailable')

        const payload: unknown = await response.json()
        const parsed = airReadingSchema.safeParse(payload)
        if (!parsed.success) throw new Error('Live reading response failed validation')

        if (parsed.data.aqi === null && parsed.data.pm25 === null) {
          throw new Error('No current measurements returned for this location')
        }

        if (!cancelled) {
          setReading(parsed.data)
          setUsedFallback(false)
          setCacheHit(response.headers.get('X-Airwise-Cache') === 'hit')
        }
      } catch {
        if (!cancelled) {
          setReading(createDemoReading(city))
          setLiveError(DEMO_UNAVAILABLE_NOTICE)
          setUsedFallback(true)
          setCacheHit(false)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [city, requestId])

  return {
    reading,
    loading,
    liveError,
    cacheHit,
    usedFallback,
    refresh: () => setRequestId((current) => current + 1),
  }
}
