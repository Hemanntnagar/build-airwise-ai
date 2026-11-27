import '@/lib/api/test/mock-redis-rate-limit'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getMockedRateLimiter, resetMockedRateLimit } from '@/lib/api/test/mock-redis-rate-limit'
import { postToApi } from '@/lib/api/test/post-request'

vi.mock('ai', () => ({
  generateText: vi.fn(),
  Output: { object: vi.fn(() => ({})) },
}))

import { POST } from './route'

describe('POST /api/daily-routine', () => {
  beforeEach(() => {
    resetMockedRateLimit(true)
  })

  it('returns 429 when the Redis-backed rate limit is exceeded', async () => {
    getMockedRateLimiter().limit.mockResolvedValue({ success: false })
    const response = await POST(postToApi('/api/daily-routine', '{}', '203.0.113.20'))
    expect(response.status).toBe(429)
    expect(await response.json()).toEqual({
      error: 'Too many requests. Try again shortly.',
    })
  })

  it('returns 400 when environmental context fails validation', async () => {
    const response = await POST(postToApi('/api/daily-routine', '{}', '203.0.113.21'))
    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({
      error: 'Invalid environmental or profile context',
    })
  })

  it('returns 413 when the request body exceeds the size limit', async () => {
    const response = await POST(
      postToApi('/api/daily-routine', 'x'.repeat(8193), '203.0.113.22'),
    )
    expect(response.status).toBe(413)
    expect(await response.json()).toEqual({ error: 'Request is too large' })
  })
})