import { getAqiStatus } from '@/lib/aqi'
import { createFamilyGuidance } from '@/lib/guidance'
import { createIndoorAirGuidance } from '@/lib/indoor-air-guidance'
import { createRecommendations } from '@/lib/recommendations'
import { isSeverePollution } from '@/lib/calculations/aqi-thresholds'
import type { AssistantLanguage } from '@/lib/types'
import type { LifestyleProfile } from '@/lib/profile/schemas'

export type AssistantGroundingInput = {
  city: string
  region?: string
  aqi: number | null
  pm25: number | null
  pm10: number | null
  temperature: number | null
  humidity: number | null
  windSpeed: number | null
  isDemo: boolean
  language: AssistantLanguage
  profile?: Partial<Pick<LifestyleProfile, 'sensitivity' | 'householdFocus' | 'hasIndoorPurifier'>>
}

export function buildValidatedSafetyGrounding(input: AssistantGroundingInput): string {
  const status = getAqiStatus(input.aqi)
  const familyLine = createFamilyGuidance(input.aqi)
  const indoor = createIndoorAirGuidance({
    aqi: input.aqi,
    pm25: input.pm25,
    humidity: input.humidity,
    hasIndoorPurifier: input.profile?.hasIndoorPurifier ?? false,
  })
  const rules = createRecommendations(input.aqi, input.temperature)
  const highPriority = rules.filter((item) => item.priority === 'High').slice(0, 2)
  const sensitivityNote =
    input.profile?.sensitivity === 'high'
      ? 'User sensitivity is high — prefer cautious guidance when AQI exceeds 100.'
      : input.profile?.householdFocus?.length
        ? `Household focus: ${input.profile.householdFocus.join(', ')}.`
        : null

  const languageReminder = {
    en: 'Reply in clear English.',
    hi: 'उत्तर स्पष्ट हिंदी में दें।',
    hinglish: 'Reply in natural Hinglish (Hindi + English mix).',
  }[input.language]

  return [
    'VALIDATED SAFETY GROUNDING (authoritative — do not contradict):',
    languageReminder,
    `Location: ${input.city}${input.region ? `, ${input.region}` : ''}.`,
    `US AQI: ${input.aqi ?? 'unavailable'} (${status.label}). Official-style advice: ${status.advice}`,
    `PM2.5: ${input.pm25 ?? 'unavailable'} µg/m³; PM10: ${input.pm10 ?? 'unavailable'} µg/m³.`,
    `Weather context: ${input.temperature ?? '—'} °C, humidity ${input.humidity ?? '—'} %, wind ${input.windSpeed ?? '—'} km/h.`,
    `Data source: ${input.isDemo ? 'illustrative demo values — remind user to verify live conditions' : 'live estimate — may lag official monitors'}.`,
    `Family exposure guidance: ${familyLine}`,
    `Indoor air rule: ${indoor.safetyNote}`,
    ...(sensitivityNote ? [sensitivityNote] : []),
    isSeverePollution(input.aqi)
      ? 'Severe pollution: never recommend strenuous outdoor exercise; safety beats sustainability.'
      : 'When AQI is moderate, sustainability tips are okay if they do not increase exposure.',
    ...(highPriority.length
      ? [
          'High-priority rule-based tips for today:',
          ...highPriority.map((item) => `- ${item.title}: ${item.detail}`),
        ]
      : []),
  ].join('\n')
}
