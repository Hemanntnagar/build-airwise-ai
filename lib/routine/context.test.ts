import { describe, expect, it } from 'vitest'
import {
  buildEnvironmentalContext,
  formatEnvironmentalContextForPrompt,
} from '@/lib/routine/context'
import { CITIES } from '@/lib/cities'
import { createDemoReading } from '@/data/demo-air-quality'
import { createDefaultLifestyleProfile } from '@/lib/profile/schemas'

describe('buildEnvironmentalContext', () => {
  it('includes air and profile fields for prompting', () => {
    const context = buildEnvironmentalContext({
      city: CITIES[0],
      reading: createDemoReading(CITIES[0]),
      profile: createDefaultLifestyleProfile(),
    })

    const prompt = formatEnvironmentalContextForPrompt(context)
    expect(prompt).toContain(CITIES[0].name)
    expect(prompt).toContain('Commute mode')
    expect(context.aqiLabel.length).toBeGreaterThan(0)
  })
})
