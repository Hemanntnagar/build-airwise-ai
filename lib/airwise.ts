export type {
  AqiStatus,
  AirReading,
  AssistantLanguage,
  City,
  Recommendation,
  TransportMode,
} from '@/lib/types'
export { TRANSPORT_MODES } from '@/lib/types'
export { CITIES } from '@/lib/cities'
export { getAqiStatus } from '@/lib/aqi'
export { AQI_STANDARD, LIVE_SOURCE_LABEL } from '@/lib/data/constants'
export { searchPresetCities, findNearestPresetCity } from '@/lib/data/location'
export { buildPollutantSnapshots, pollutantLevelTone } from '@/lib/data/pollutants'
export { airReadingSchema, parseAirReading } from '@/lib/data/schemas'
export {
  EMISSION_FACTOR_REFERENCE,
  ILLUSTRATIVE_EMISSION_FACTORS_KG_PER_PASSENGER_KM,
  TRANSPORT_MODE_LABELS,
  calculateEmissions,
  compareEmissionsScenarios,
} from '@/lib/emissions'
export {
  COMMUTE_EXPOSURE_FACTOR_PER_KM,
  calculateCommuteExposure,
  calculateOutdoorExposure,
} from '@/lib/exposure'
export { planGreenCommute } from '@/lib/commute-planner'
export { createIndoorAirGuidance } from '@/lib/indoor-air-guidance'
export {
  AQI_SEVERE_SAFETY_PRIORITY,
  isSeverePollution,
  isUnhealthyForSensitiveGroups,
} from '@/lib/calculations/aqi-thresholds'
export { createRecommendations } from '@/lib/recommendations'
export {
  createDefaultLifestyleProfile,
  lifestyleProfileSchema,
  type LifestyleProfile,
} from '@/lib/profile/schemas'
export { buildEnvironmentalContext } from '@/lib/routine/context'
export { createRuleBasedDailyRoutine } from '@/lib/routine/fallback'
export { applyRoutineSafetyRules } from '@/lib/routine/safety'
export { dailyRoutineSchema, type DailyRoutineResponse } from '@/lib/routine/schemas'
export { createFamilyExposureSummary, createFamilyGuidance } from '@/lib/guidance'
export { createAssistantFallback } from '@/lib/assistant-fallback'
export {
  DEMO_COMMUNITY_CHALLENGES,
  DEMO_COMMUNITY_NOTICE,
  DEMO_DATA_LABEL,
  DEMO_FOOTER_LABEL,
  DEMO_INDOOR_TIPS,
  DEMO_SOURCE_LABEL,
  DEMO_SUGGESTED_PROMPTS,
  DEMO_UNAVAILABLE_NOTICE,
  createDemoReading,
  createDemoReadings,
} from '@/data/demo-air-quality'
