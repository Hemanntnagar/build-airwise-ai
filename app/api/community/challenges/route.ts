import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createAirWiseRateLimiter, getRequestClientIp } from '@/lib/api/rate-limit'
import { communityDayKey } from '@/lib/community/day-key'
import { isKnownChallengeId } from '@/lib/community/challenges'
import { readCommunityTotals, recordAnonymousCommunityCompletion } from '@/lib/community/server-store'

const rateLimiter = createAirWiseRateLimiter('airwise:community', 30, '1 m')

const postSchema = z.object({
  challengeId: z.string().min(1).max(64),
  participantToken: z.string().min(16).max(128),
})

export async function GET() {
  const dayKey = communityDayKey()
  const totals = await readCommunityTotals(dayKey)
  return NextResponse.json({
    dayKey,
    totals,
    privacy: 'Counts are anonymous aggregates. No names, locations, or participant tokens are stored.',
  })
}

export async function POST(request: NextRequest) {
  if (rateLimiter) {
    const clientIp = getRequestClientIp(request)
    if (!clientIp) return NextResponse.json({ error: 'Unable to verify request source' }, { status: 400 })
    try {
      const { success } = await rateLimiter.limit(clientIp)
      if (!success) return NextResponse.json({ error: 'Too many requests. Try again shortly.' }, { status: 429 })
    } catch {
      return NextResponse.json({ error: 'Community tracking is temporarily unavailable' }, { status: 503 })
    }
  }

  const rawBody = await request.text()
  if (new TextEncoder().encode(rawBody).byteLength > 2048) {
    return NextResponse.json({ error: 'Request is too large' }, { status: 413 })
  }

  let body: unknown
  try {
    body = JSON.parse(rawBody)
  } catch {
    body = null
  }

  const parsed = postSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Invalid challenge submission' }, { status: 400 })

  const { challengeId, participantToken } = parsed.data
  if (!isKnownChallengeId(challengeId)) {
    return NextResponse.json({ error: 'Unknown challenge' }, { status: 400 })
  }

  const result = await recordAnonymousCommunityCompletion({ challengeId, participantToken })
  return NextResponse.json({
    accepted: result.accepted,
    duplicate: result.duplicate,
    dayKey: communityDayKey(),
    totals: result.totals,
  })
}