import { describe, expect, it } from 'vitest'
import { buildEnvironmentalContext } from '@/lib/routine/context'
import { applyRoutineSafetyRules } from '@/lib/routine/safety'
import { dailyRoutineSchema } from '@/lib/routine/schemas'
import { CITIES } from '@/lib/cities'
import { createDemoReading } from '@/data/demo-air-quality'
import { mergeLifestyleProfile, createDefaultLifestyleProfile } from '@/lib/profile/schemas'

describe('applyRoutineSafetyRules', () => {
  it('blocks strenuous outdoor exercise when AQI is unhealthy', () => {
    const reading = createDemoReading(CITIES[0])
    const profile = mergeLifestyleProfile(createDefaultLifestyleProfile(), {
      onboardingCompleted: true,
      sensitivity: 'moderate',
    })
    const context = buildEnvironmentalContext({
      city: CITIES[0],
      reading: { ...reading, aqi: 180, isDemo: true },
      profile,
    })

    const unsafe = dailyRoutineSchema.parse({
      summary: 'Plan for today',
      safetyNotes: ['General guidance only.'],
      items: [
        {
          time: 'Midday',
          title: 'Go for an outdoor run',
          detail: 'Take a vigorous outdoor workout in the park.',
          explanation: 'You like running outdoors.',
          icon: 'activity',
          priority: 'Low',
          cost: 'No cost',
          affordableAlternative: 'Indoor workout',
        },
        {
          time: 'Morning',
          title: 'Commute',
          detail: 'Leave early.',
          explanation: 'Beat traffic.',
          icon: 'sunrise',
          priority: 'Low',
          cost: 'No cost',
          affordableAlternative: 'Transit',
        },
        {
          time: 'At home',
          title: 'Ventilate',
          detail: 'Open windows.',
          explanation: 'Fresh air.',
          icon: 'house',
          priority: 'Medium',
          cost: 'No cost',
          affordableAlternative: 'Exhaust fan only when cooking',
        },
      ],
    })

    const safe = applyRoutineSafetyRules(unsafe, context)
    expect(safe.items[0]?.title).toMatch(/indoor/i)
    expect(safe.items[0]?.priority).toBe('High')
    expect(safe.safetyNotes.some((note) => /unhealthy/i.test(note))).toBe(true)
  })
})
