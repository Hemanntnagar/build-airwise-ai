import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

export function createAirWiseRateLimiter(
  prefix: string,
  requests: number,
  window: `${number} m` | `${number} s`,
) {
  const redisUrl = process.env.KV_REST_API_URL
  const redisToken = process.env.KV_REST_API_TOKEN
  if (!redisUrl || !redisToken) return null

  return new Ratelimit({
    redis: new Redis({ url: redisUrl, token: redisToken }),
    limiter: Ratelimit.slidingWindow(requests, window),
    prefix,
    analytics: false,
  })
}

export function getRequestClientIp(request: Request): string | null {
  return (
    request.headers.get('x-real-ip') ??
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    null
  )
}
