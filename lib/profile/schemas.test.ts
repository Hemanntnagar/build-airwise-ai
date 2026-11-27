import { describe, expect, it } from 'vitest'
import {
  createDefaultLifestyleProfile,
  lifestyleProfileSchema,
  mergeLifestyleProfile,
} from '@/lib/profile/schemas'

describe('lifestyleProfileSchema', () => {
  it('creates a valid default profile', () => {
    const profile = createDefaultLifestyleProfile()
    expect(profile.onboardingCompleted).toBe(false)
    expect(profile.commuteMode).toBe('transit')
    expect(lifestyleProfileSchema.safeParse(profile).success).toBe(true)
  })

  it('merges patches and stamps updatedAt', () => {
    const next = mergeLifestyleProfile(createDefaultLifestyleProfile(), {
      sensitivity: 'high',
      onboardingCompleted: true,
      displayName: 'Riya',
    })
    expect(next.sensitivity).toBe('high')
    expect(next.onboardingCompleted).toBe(true)
    expect(next.displayName).toBe('Riya')
    expect(next.updatedAt).toBeTruthy()
  })
})
