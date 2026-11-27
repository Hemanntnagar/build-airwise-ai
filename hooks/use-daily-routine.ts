'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { buildEnvironmentalContext } from '@/lib/routine/context'
import { createRuleBasedDailyRoutine } from '@/lib/routine/fallback'
import type { DailyRoutineResponse } from '@/lib/routine/schemas'
import type { AirReading, City } from '@/lib/types'
import type { LifestyleProfile } from '@/lib/profile/schemas'

type DailyRoutineState = {
  routine: DailyRoutineResponse | null
  loading: boolean
  error: string
}

function buildFetchKey(city: City, reading: AirReading, profile: LifestyleProfile): string {
  return JSON.stringify({
    city: city.name,
    aqi: reading.aqi,
    temperature: reading.temperature,
    pm25: reading.pm25,
    updatedAt: reading.updatedAt,
    isDemo: reading.isDemo,
    profile,
  })
}

async function fetchDailyRoutine(
  city: City,
  reading: AirReading,
  profile: LifestyleProfile,
): Promise<{ routine: DailyRoutineResponse; error: string }> {
  const context = buildEnvironmentalContext({ city, reading, profile })
  try {
    const response = await fetch('/api/daily-routine', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(context),
    })
    if (!response.ok) throw new Error('Routine unavailable')
    const routine = (await response.json()) as DailyRoutineResponse
    return { routine, error: '' }
  } catch {
    return {
      routine: {
        ...createRuleBasedDailyRoutine(context),
        source: 'rules',
      },
      error: 'Using rule-based tips while the AI planner is unavailable.',
    }
  }
}

export function useDailyRoutine(
  city: City,
  reading: AirReading,
  profile: LifestyleProfile,
  enabled: boolean,
) {
  const [state, setState] = useState<DailyRoutineState>({
    routine: null,
    loading: false,
    error: '',
  })
  const lastFetchKey = useRef('')
  const requestId = useRef(0)

  const runFetch = useCallback(
    async (force = false) => {
      if (!enabled) return
      const fetchKey = buildFetchKey(city, reading, profile)
      if (!force && fetchKey === lastFetchKey.current) return

      const currentRequest = ++requestId.current
      setState((current) => ({ ...current, loading: true, error: '' }))
      const result = await fetchDailyRoutine(city, reading, profile)
      if (currentRequest !== requestId.current) return

      lastFetchKey.current = fetchKey
      setState({
        routine: result.routine,
        loading: false,
        error: result.error,
      })
    },
    [city, reading, profile, enabled],
  )

  useEffect(() => {
    if (!enabled) return
    lastFetchKey.current = ''
    let cancelled = false
    void (async () => {
      if (cancelled) return
      await runFetch(true)
    })()
    return () => {
      cancelled = true
    }
  }, [enabled, runFetch])

  const refresh = useCallback(() => runFetch(true), [runFetch])

  return { ...state, refresh }
}
