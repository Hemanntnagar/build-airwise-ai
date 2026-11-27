import { calculateOutdoorExposure } from '@/lib/exposure'
import type { LifestyleProfile } from '@/lib/profile/schemas'
import { isSeverePollution } from '@/lib/calculations/aqi-thresholds'

export function createFamilyGuidance(aqi: number | null) {
  if (aqi === null) {
    return 'A current reading is unavailable. Check official local air-quality alerts before planning prolonged outdoor time.'
  }
  if (aqi > 150) {
    return 'On this higher-AQI day, consider moving strenuous activity indoors, keeping outdoor time flexible, and checking local alerts before leaving.'
  }
  if (aqi > 100) {
    return 'If anyone prefers extra caution, consider shorter outdoor exertion and recheck conditions before a longer trip.'
  }
  return 'Conditions are more favorable at this reading, but air quality can change. Recheck before longer outdoor plans.'
}

export function createFamilyExposureSummary(
  aqi: number | null,
  profile: Pick<LifestyleProfile, 'outdoorMinutesTypical' | 'activityLevel' | 'householdFocus'>,
) {
  const exposure = calculateOutdoorExposure({
    aqi,
    outdoorMinutes: profile.outdoorMinutesTypical,
    activityLevel: profile.activityLevel,
    householdFocusCount: profile.householdFocus.length,
  })
  const safetyLead = isSeverePollution(aqi)
    ? 'Severe pollution rules apply: shorten or move outdoor time indoors before considering greener trips.'
    : null
  return {
    ...exposure,
    safetyLead,
  }
}
