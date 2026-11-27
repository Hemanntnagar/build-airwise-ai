import { vi } from 'vitest'

const rateLimitState = vi.hoisted(() => ({
  limiter: { limit: vi.fn<() => Promise<{ success: boolean }>>() },
}))

vi.mock('@upstash/redis', () => ({
  Redis: vi.fn().mockImplementation(() => ({})),
}))

vi.mock('@/lib/api/rate-limit', async (importOriginal) => {
  const original = await importOriginal<typeof import('@/lib/api/rate-limit')>()
  return {
    ...original,
    createAirWiseRateLimiter: vi.fn(() => rateLimitState.limiter),
  }
})

export function getMockedRateLimiter() {
  return rateLimitState.limiter
}

export function resetMockedRateLimit(success = true) {
  const limiter = rateLimitState.limiter
  limiter.limit.mockReset()
  limiter.limit.mockResolvedValue({ success })
}