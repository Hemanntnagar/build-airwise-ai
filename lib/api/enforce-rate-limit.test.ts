import { describe, expect, it, vi } from 'vitest'
import { enforceRateLimit } from '@/lib/api/enforce-rate-limit'

describe('enforceRateLimit', () => {
  it('allows requests when no limiter is configured', async () => {
    const request = new Request('https://example.com/api')
    const result = await enforceRateLimit(request, null)
    expect(result).toBeNull()
  })

  it('rejects when client IP cannot be determined', async () => {
    const limiter = {
      limit: vi.fn(),
    } as unknown as Parameters<typeof enforceRateLimit>[1]

    const request = new Request('https://example.com/api')
    const result = await enforceRateLimit(request, limiter)
    expect(result?.status).toBe(400)
  })
})
