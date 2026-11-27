import { NextResponse } from 'next/server'
import type { Ratelimit } from '@upstash/ratelimit'
import { getRequestClientIp } from '@/lib/api/rate-limit'

/** Returns a JSON error response when the limit is exceeded; null when the request may proceed. */
export async function enforceRateLimit(
  request: Request,
  rateLimiter: Ratelimit | null,
  unavailableMessage = 'Service is temporarily unavailable',
): Promise<NextResponse | null> {
  if (!rateLimiter) return null

  const clientIp = getRequestClientIp(request)
  if (!clientIp) {
    return NextResponse.json({ error: 'Unable to verify request source' }, { status: 400 })
  }

  try {
    const { success } = await rateLimiter.limit(clientIp)
    if (!success) {
      return NextResponse.json({ error: 'Too many requests. Try again shortly.' }, { status: 429 })
    }
  } catch {
    return NextResponse.json({ error: unavailableMessage }, { status: 503 })
  }

  return null
}
