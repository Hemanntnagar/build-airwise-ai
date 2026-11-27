/**
 * US AQI band thresholds used across AirWise rule-based guidance.
 * @see https://www.airnow.gov/aqi/aqi-basics/
 */

export const AQI_GOOD_MAX = 50
export const AQI_MODERATE_MAX = 100
export const AQI_UNHEALTHY_SENSITIVE_MAX = 150
export const AQI_UNHEALTHY_MAX = 200

/** AQI above this triggers safety-first overrides over sustainability tips. */
export const AQI_SEVERE_SAFETY_PRIORITY = AQI_UNHEALTHY_SENSITIVE_MAX

export function isSeverePollution(aqi: number | null): boolean {
  return aqi !== null && aqi > AQI_SEVERE_SAFETY_PRIORITY
}

export function isUnhealthyForSensitiveGroups(aqi: number | null): boolean {
  return aqi !== null && aqi > AQI_MODERATE_MAX
}
