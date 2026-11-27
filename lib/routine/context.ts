import type { AirReading, City } from '@/lib/types'
import type { LifestyleProfile } from '@/lib/profile/schemas'
import { getAqiStatus } from '@/lib/aqi'
import { environmentalContextSchema, type EnvironmentalContext } from '@/lib/routine/schemas'

export function buildEnvironmentalContext(input: {
  city: City
  reading: AirReading
  profile: LifestyleProfile
}): EnvironmentalContext {
  const status = getAqiStatus(input.reading.aqi)
  return environmentalContextSchema.parse({
    city: input.city.name,
    region: input.city.region,
    aqi: input.reading.aqi,
    aqiLabel: status.label,
    pm25: input.reading.pm25,
    pm10: input.reading.pm10,
    temperature: input.reading.temperature,
    humidity: input.reading.humidity,
    windSpeed: input.reading.windSpeed,
    isDemo: input.reading.isDemo,
    profile: input.profile,
  })
}

export function formatEnvironmentalContextForPrompt(context: EnvironmentalContext): string {
  const { profile } = context
  return [
    `City: ${context.city}, ${context.region}`,
    `US AQI: ${context.aqi ?? 'unavailable'} (${context.aqiLabel})`,
    `PM2.5: ${context.pm25 ?? 'unavailable'} µg/m³`,
    `PM10: ${context.pm10 ?? 'unavailable'} µg/m³`,
    `Temperature: ${context.temperature ?? 'unavailable'} °C`,
    `Humidity: ${context.humidity ?? 'unavailable'} %`,
    `Wind: ${context.windSpeed ?? 'unavailable'} km/h`,
    `Data is ${context.isDemo ? 'illustrative demo' : 'live estimate'} values`,
    `Profile sensitivity: ${profile.sensitivity}`,
    `Typical activity level: ${profile.activityLevel}`,
    `Commute mode: ${profile.commuteMode}`,
    `Household focus: ${profile.householdFocus.length ? profile.householdFocus.join(', ') : 'none selected'}`,
    `Typical outdoor minutes: ${profile.outdoorMinutesTypical}`,
    `Indoor purifier: ${profile.hasIndoorPurifier ? 'yes' : 'no'}`,
  ].join('\n')
}
