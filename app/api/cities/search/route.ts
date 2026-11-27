import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { searchOpenMeteoCities } from '@/lib/data/adapters/open-meteo-geocoding'
import { enforceRateLimit } from '@/lib/api/enforce-rate-limit'
import { createAirWiseRateLimiter } from '@/lib/api/rate-limit'
import { searchPresetCities } from '@/lib/data/location'
import type { City } from '@/lib/types'

const rateLimiter = createAirWiseRateLimiter('airwise:cities', 40, '1 m')

const querySchema = z.object({
  q: z.string().trim().min(1).max(80),
  limit: z.coerce.number().int().min(1).max(12).default(8),
})

export const dynamic = 'force-dynamic'

function dedupeCities(results: City[]): City[] {
  const seen = new Set<string>()
  const unique: City[] = []
  for (const city of results) {
    const key = `${city.name.toLowerCase()}|${city.latitude.toFixed(3)}|${city.longitude.toFixed(3)}`
    if (seen.has(key)) continue
    seen.add(key)
    unique.push(city)
  }
  return unique
}

export async function GET(request: NextRequest) {
  const limited = await enforceRateLimit(
    request,
    rateLimiter,
    'City search is temporarily unavailable',
  )
  if (limited) return limited

  const parsed = querySchema.safeParse({
    q: request.nextUrl.searchParams.get('q') ?? '',
    limit: request.nextUrl.searchParams.get('limit') ?? '8',
  })

  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid search query' }, { status: 400 })
  }

  const { q, limit } = parsed.data
  const presetMatches = searchPresetCities(q, limit)

  const remote = await searchOpenMeteoCities(q, limit)
  if (!remote.ok) {
    return NextResponse.json({
      results: presetMatches,
      partial: presetMatches.length > 0,
      warning: 'Remote city search is temporarily unavailable. Showing preset cities only.',
    })
  }

  const results = dedupeCities([...presetMatches, ...remote.results]).slice(0, limit)

  return NextResponse.json({ results, partial: false })
}
