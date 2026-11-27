import { describe, expect, it } from 'vitest'
import { createIndoorAirGuidance } from '@/lib/indoor-air-guidance'

describe('createIndoorAirGuidance', () => {
  it('closes ventilation guidance when AQI is severe', () => {
    const guidance = createIndoorAirGuidance({
      aqi: 180,
      pm25: 90,
      humidity: 40,
      hasIndoorPurifier: false,
    })
    expect(guidance.ventilation).toBe('keep_closed')
    expect(guidance.tips[0]?.title).toMatch(/closed/i)
    expect(guidance.safetyNote).toMatch(/Unhealthy/)
  })

  it('references purifier in tips when profile has one', () => {
    const guidance = createIndoorAirGuidance({
      aqi: 60,
      pm25: 20,
      humidity: 50,
      hasIndoorPurifier: true,
    })
    expect(guidance.tips.some((tip) => /purifier/i.test(tip.title))).toBe(true)
  })
})
