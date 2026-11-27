import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { loadLiveAirReading } from '@/lib/data/live-reading'
import { coordinatesMatchCity, findPresetCityByName, isValidCoordinate } from '@/lib/data/location'
import { enforceRateLimit } from '@/lib/api/enforce-rate-limit'
import { createAirWiseRateLimiter } from '@/lib/api/rate-limit'
import { citySchema } from '@/lib/data/schemas'
import type { City } from '@/lib/types'

const rateLimiter = createAirWiseRateLimiter('airwise:air-quality', 90, '1 m')

const querySchema = z.object({
  lat: z.coerce.number().finite(),
  lon: z.coerce.number().finite(),
  city: z.string().optional(),
  region: z.string().optional(),
})

export const dynamic = 'force-dynamic'

function resolveRequestedCity(
  latitude: number,
  longitude: number,
  cityName?: string,
  region?: string,
): City | null {
  const preset = findPresetCityByName(cityName)
  if (preset && coordinatesMatchCity(preset, latitude, longitude)) {
    return preset
  }

  if (!cityName?.trim()) return null

  const candidate = citySchema.safeParse({
    name: cityName.trim(),
    region: region?.trim() || preset?.region || 'Custom location',
    latitude,
    longitude,
  })

  return candidate.success ? candidate.data : null
}

export async function GET(request: NextRequest) {
  const limited = await enforceRateLimit(
    request,
    rateLimiter,
    'Air quality data is temporarily unavailable',
  )
  if (limited) return limited

  const parsed = querySchema.safeParse({
    lat: request.nextUrl.searchParams.get('lat'),
    lon: request.nextUrl.searchParams.get('lon'),
    city: request.nextUrl.searchParams.get('city') ?? undefined,
    region: request.nextUrl.searchParams.get('region') ?? undefined,
  })

  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid coordinates' }, { status: 400 })
  }

  const { lat, lon, city, region } = parsed.data
  if (!isValidCoordinate(lat, lon)) {
    return NextResponse.json({ error: 'Invalid coordinates' }, { status: 400 })
  }

  const resolvedCity = resolveRequestedCity(lat, lon, city, region)
  if (!resolvedCity) {
    return NextResponse.json({ error: 'Unsupported city coordinates' }, { status: 400 })
  }

  const result = await loadLiveAirReading(resolvedCity)
  if (!result.ok) {
    return NextResponse.json(
      { error: 'Air quality data is temporarily unavailable' },
      { status: 503 },
    )
  }

  return NextResponse.json(
    {
      ...result.reading,
      cacheHit: result.cacheHit,
    },
    {
      headers: {
        'Cache-Control': 'no-store',
        'X-Airwise-Cache': result.cacheHit ? 'hit' : 'miss',
      },
    },
  )
}
