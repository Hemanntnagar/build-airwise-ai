'use client'

import { useEffect, useMemo, useState } from 'react'
import { CITIES } from '@/lib/cities'
import type { City } from '@/lib/types'

type SearchResponse = {
  results: City[]
  partial?: boolean
  warning?: string
}

export function useCitySearch(query: string) {
  const normalized = query.trim()
  const [remoteResults, setRemoteResults] = useState<City[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [warning, setWarning] = useState('')

  useEffect(() => {
    if (!normalized) return

    let cancelled = false
    const handle = window.setTimeout(() => {
      void (async () => {
        setLoading(true)
        setWarning('')
        try {
          const response = await fetch(
            `/api/cities/search?q=${encodeURIComponent(normalized)}&limit=8`,
            { cache: 'no-store' },
          )
          if (!response.ok) throw new Error('Search failed')
          const data = (await response.json()) as SearchResponse
          if (!cancelled) {
            setRemoteResults(data.results)
            setWarning(data.warning ?? '')
          }
        } catch {
          if (!cancelled) {
            setRemoteResults(
              CITIES.filter(
                (city) =>
                  city.name.toLowerCase().includes(normalized.toLowerCase()) ||
                  city.region.toLowerCase().includes(normalized.toLowerCase()),
              ),
            )
            setWarning('City search is temporarily unavailable. Showing preset matches only.')
          }
        } finally {
          if (!cancelled) setLoading(false)
        }
      })()
    }, 250)

    return () => {
      cancelled = true
      window.clearTimeout(handle)
    }
  }, [normalized])

  const results = useMemo(() => {
    if (!normalized) return CITIES
    return remoteResults ?? CITIES
  }, [normalized, remoteResults])

  return { results, loading: normalized ? loading : false, warning: normalized ? warning : '' }
}
