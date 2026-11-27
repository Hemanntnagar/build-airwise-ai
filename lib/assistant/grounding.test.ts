import { describe, expect, it } from 'vitest'
import { buildValidatedSafetyGrounding } from '@/lib/assistant/grounding'

describe('buildValidatedSafetyGrounding', () => {
  it('includes rule-based high priority tips for severe AQI', () => {
    const block = buildValidatedSafetyGrounding({
      city: 'New Delhi',
      aqi: 168,
      pm25: 82,
      pm10: 120,
      temperature: 22,
      humidity: 48,
      windSpeed: 7,
      isDemo: true,
      language: 'en',
    })
    expect(block).toMatch(/VALIDATED SAFETY GROUNDING/)
    expect(block).toMatch(/strenuous outdoor exercise/i)
  })
})
