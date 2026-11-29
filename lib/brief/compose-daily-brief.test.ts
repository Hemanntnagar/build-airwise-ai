import { describe, expect, it } from 'vitest'
import { composeDailyEnvironmentalBrief } from '@/lib/brief/compose-daily-brief'
import { createDefaultLifestyleProfile } from '@/lib/profile/schemas'
import { getAqiStatus } from '@/lib/aqi'
import { createDemoReading } from '@/data/demo-air-quality'

describe('composeDailyEnvironmentalBrief', () => {
  it('includes salutation and attribution', () => {
    const reading = createDemoReading({ name: 'Pune', region: 'IN', latitude: 18.5, longitude: 73.8 })
    const brief = composeDailyEnvironmentalBrief({
      reading,
      profile: { ...createDefaultLifestyleProfile(), displayName: 'Asha' },
      status: getAqiStatus(reading.aqi),
      windows: [],
    })
    expect(brief.salutation).toContain('Asha')
    expect(brief.attribution).toBe(reading.source)
    expect(brief.lead).toMatch(/Pune/i)
  })
})