import '@/lib/api/test/mock-redis-rate-limit'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getMockedRateLimiter, resetMockedRateLimit } from '@/lib/api/test/mock-redis-rate-limit'
import { postToApi } from '@/lib/api/test/post-request'

vi.mock('ai', () => ({
  generateText: vi.fn(),
  Output: { object: vi.fn(() => ({})) },
}))

import { POST } from './route'

describe('POST /api/assistant', () => {
  beforeEach(() => {
    resetMockedRateLimit(true)
  })

  it('returns 429 when the Redis-backed rate limit is exceeded', async () => {
    const limiter = getMockedRateLimiter()
    limiter.limit.mockResolvedValue({ success: false })
    const response = await POST(postToApi('/api/assistant', '{}', '203.0.113.10'))
    expect(response.status).toBe(429)
    expect(await response.json()).toEqual({
      error: 'Too many requests. Try again shortly.',
    })
    expect(limiter.limit).toHaveBeenCalledWith('203.0.113.10')
  })

  it('returns 400 when the JSON body fails validation', async () => {
    const response = await POST(postToApi('/api/assistant', '{}', '203.0.113.11'))
    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({
      error: 'Invalid question or air quality context',
    })
  })

  it('returns 413 when the request body exceeds the size limit', async () => {
    const response = await POST(
      postToApi('/api/assistant', 'x'.repeat(8193), '203.0.113.12'),
    )
    expect(response.status).toBe(413)
    expect(await response.json()).toEqual({ error: 'Request is too large' })
  })
})