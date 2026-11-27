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
