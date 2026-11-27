import { describe, expect, it } from 'vitest'
import { dailyRoutineRequestSchema } from '@/lib/routine/schemas'
import { buildEnvironmentalContext } from '@/lib/routine/context'
import { CITIES } from '@/lib/cities'
import { createDemoReading } from '@/data/demo-air-quality'
import { createDefaultLifestyleProfile } from '@/lib/profile/schemas'

describe('dailyRoutineRequestSchema', () => {
  it('validates environmental context payloads for the routine API', () => {
    const context = buildEnvironmentalContext({
      city: CITIES[0],
      reading: createDemoReading(CITIES[0]),
      profile: createDefaultLifestyleProfile(),
    })
    expect(dailyRoutineRequestSchema.safeParse(context).success).toBe(true)
  })

  it('rejects invalid AQI values', () => {
    const context = buildEnvironmentalContext({
      city: CITIES[0],
      reading: createDemoReading(CITIES[0]),
      profile: createDefaultLifestyleProfile(),
    })
    expect(dailyRoutineRequestSchema.safeParse({ ...context, aqi: -1 }).success).toBe(false)
  })
})
