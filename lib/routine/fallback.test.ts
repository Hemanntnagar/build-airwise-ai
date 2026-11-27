import { describe, expect, it } from 'vitest'
import { buildEnvironmentalContext } from '@/lib/routine/context'
import { createRuleBasedDailyRoutine } from '@/lib/routine/fallback'
import { CITIES } from '@/lib/cities'
import { createDemoReading } from '@/data/demo-air-quality'
import { createDefaultLifestyleProfile } from '@/lib/profile/schemas'

describe('createRuleBasedDailyRoutine', () => {
  it('returns explainable structured items from environmental context', () => {
    const context = buildEnvironmentalContext({
      city: CITIES[0],
      reading: createDemoReading(CITIES[0]),
      profile: { ...createDefaultLifestyleProfile(), onboardingCompleted: true },
    })

    const routine = createRuleBasedDailyRoutine(context)
    expect(routine.items.length).toBeGreaterThanOrEqual(3)
    expect(routine.items.every((item) => item.explanation.length > 0)).toBe(true)
    expect(routine.safetyNotes.length).toBeGreaterThan(0)
  })
})
