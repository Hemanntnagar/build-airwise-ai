import { createHash } from 'node:crypto'
import { Redis } from '@upstash/redis'
import { communityDayKey } from '@/lib/community/day-key'
import { COMMUNITY_CHALLENGE_IDS } from '@/lib/community/challenges'

const DEDUP_TTL_SECONDS = 60 * 60 * 48

function getRedis(): Redis | null {
  const url = process.env.KV_REST_API_URL
  const token = process.env.KV_REST_API_TOKEN
  if (!url || !token) return null
  return new Redis({ url, token })
}

export function hashParticipantToken(token: string): string {
  return createHash('sha256').update(token).digest('hex').slice(0, 32)
}

export async function recordAnonymousCommunityCompletion(input: {
  challengeId: string
  participantToken: string
  dayKey?: string
}): Promise<{
  accepted: boolean
  duplicate: boolean
  totals: Record<string, number> | null
}> {
  const redis = getRedis()
  const dayKey = input.dayKey ?? communityDayKey()
  if (!redis) {
    return { accepted: true, duplicate: false, totals: null }
  }

  const tokenHash = hashParticipantToken(input.participantToken)
  const dedupKey = `airwise:community:dedup:${dayKey}:${input.challengeId}:${tokenHash}`
  const countKey = `airwise:community:count:${dayKey}:${input.challengeId}`

  const set = await redis.set(dedupKey, '1', { nx: true, ex: DEDUP_TTL_SECONDS })
  if (set === null) {
    const totals = await readCommunityTotals(dayKey)
    return { accepted: false, duplicate: true, totals }
  }

  await redis.incr(countKey)
  await redis.expire(countKey, DEDUP_TTL_SECONDS)
  const totals = await readCommunityTotals(dayKey)
  return { accepted: true, duplicate: false, totals }
}

export async function readCommunityTotals(
  dayKey = communityDayKey(),
): Promise<Record<string, number> | null> {
  const redis = getRedis()
  if (!redis) return null
  const totals: Record<string, number> = {}
  await Promise.all(
    COMMUNITY_CHALLENGE_IDS.map(async (id) => {
      const value = await redis.get<number>(`airwise:community:count:${dayKey}:${id}`)
      totals[id] = typeof value === 'number' ? value : 0
    }),
  )
  return totals
}
