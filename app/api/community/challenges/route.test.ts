import '@/lib/api/test/mock-redis-rate-limit'
import { beforeEach, describe, expect, it } from 'vitest'
import { getMockedRateLimiter, resetMockedRateLimit } from '@/lib/api/test/mock-redis-rate-limit'
import { postToApi } from '@/lib/api/test/post-request'

import { POST } from './route'

describe('POST /api/community/challenges', () => {
  beforeEach(() => {
    resetMockedRateLimit(true)
  })

  it('returns 429 when the Redis-backed rate limit is exceeded', async () => {
    getMockedRateLimiter().limit.mockResolvedValue({ success: false })
    const response = await POST(
      postToApi('/api/community/challenges', '{}', '203.0.113.30'),
    )
    expect(response.status).toBe(429)
    expect(await response.json()).toEqual({
      error: 'Too many requests. Try again shortly.',
    })
  })

  it('returns 400 when the challenge submission fails validation', async () => {
    const response = await POST(
      postToApi('/api/community/challenges', '{}', '203.0.113.31'),
    )
    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: 'Invalid challenge submission' })
  })

  it('returns 413 when the request body exceeds the size limit', async () => {
    const response = await POST(
      postToApi('/api/community/challenges', 'x'.repeat(2049), '203.0.113.32'),
    )
    expect(response.status).toBe(413)
    expect(await response.json()).toEqual({ error: 'Request is too large' })
  })
})