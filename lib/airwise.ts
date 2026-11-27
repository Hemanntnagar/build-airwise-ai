export type City = {
  name: string
  region: string
  latitude: number
  longitude: number
}

export const CITIES: City[] = [
  { name: 'New Delhi', region: 'India', latitude: 28.6139, longitude: 77.209 },
  { name: 'Bhopal', region: 'India', latitude: 23.2599, longitude: 77.4126 },
  { name: 'Mumbai', region: 'India', latitude: 19.076, longitude: 72.8777 },
  { name: 'Bengaluru', region: 'India', latitude: 12.9716, longitude: 77.5946 },
]

export type AirReading = {
  city: City
  aqi: number | null
  pm25: number | null
  pm10: number | null
  ozone: number | null
  nitrogenDioxide: number | null
  carbonMonoxide: number | null
  sulphurDioxide: number | null
  temperature: number | null
  humidity: number | null
  windSpeed: number | null
  hourly: Array<{ time: string; aqi: number | null }>
  updatedAt: string | null
  source: string
  isDemo: boolean
}

export type AqiStatus = {
  label: string
  description: string
  color: string
  advice: string
}

export function getAqiStatus(aqi: number | null): AqiStatus {
  if (aqi === null || !Number.isFinite(aqi)) {
    return { label: 'Unavailable', description: 'No current reading', color: 'slate', advice: 'Check again shortly or use general precautions.' }
  }
  if (aqi <= 50) return { label: 'Good', description: 'Air quality is satisfactory', color: 'green', advice: 'Enjoy outdoor activities as usual.' }
  if (aqi <= 100) return { label: 'Moderate', description: 'Acceptable for most people', color: 'yellow', advice: 'Sensitive individuals may choose lighter outdoor activity.' }
  if (aqi <= 150) return { label: 'Unhealthy for sensitive groups', description: 'Sensitive groups may be affected', color: 'orange', advice: 'Children and sensitive groups should reduce prolonged outdoor exertion.' }
  if (aqi <= 200) return { label: 'Unhealthy', description: 'Some people may experience effects', color: 'red', advice: 'Reduce prolonged or strenuous outdoor activity.' }
  if (aqi <= 300) return { label: 'Very unhealthy', description: 'Health alert: risk is increased', color: 'purple', advice: 'Avoid strenuous outdoor activity; keep outdoor time brief.' }
  return { label: 'Hazardous', description: 'Emergency conditions', color: 'maroon', advice: 'Stay indoors where possible and follow local public-health guidance.' }
}

export const TRANSPORT_MODES = ['car', 'motorcycle', 'transit', 'carpool', 'walk', 'cycle', 'ev'] as const
export type TransportMode = (typeof TRANSPORT_MODES)[number]

const illustrativeVehicleFactors: Record<TransportMode, number> = {
  car: 0.192,
  motorcycle: 0.103,
  transit: 0.089,
  carpool: 0.192,
  walk: 0,
  cycle: 0,
  ev: 0.053,
}

export const EMISSION_FACTOR_REFERENCE = 'https://www.gov.uk/government/collections/government-conversion-factors-for-company-reporting'

export function calculateEmissions(input: {
  distanceKm: number
  tripsPerWeek: number
  occupancy: number
  mode: TransportMode
}) {
  const distance = Number.isFinite(input.distanceKm) ? Math.max(0, input.distanceKm) : 0
  const trips = Number.isFinite(input.tripsPerWeek) ? Math.max(0, input.tripsPerWeek) : 0
  const occupancy = Number.isFinite(input.occupancy) ? Math.max(1, input.occupancy) : 1
  const vehicleFactor = illustrativeVehicleFactors[input.mode]
  const perPassengerFactor = input.mode === 'transit' ? vehicleFactor : vehicleFactor / occupancy
  const weekly = distance * trips * perPassengerFactor
  return {
    kgPerTrip: distance * perPassengerFactor,
    weeklyKg: weekly,
    annualKg: weekly * 52,
    weekdayAverageKg: weekly / 5,
    factorKgPerKm: perPassengerFactor,
  }
}

export function createRecommendations(aqi: number | null, temperature: number | null) {
  const severe = aqi !== null && aqi > 150
  const moderate = aqi !== null && aqi > 100
  return [
    {
      time: 'Morning', title: severe ? 'Keep the morning commute low-exposure' : 'Check conditions before heading out', detail: severe ? 'Choose transit or carpool with windows closed; avoid waiting beside busy roads.' : 'Review the latest AQI before planning a longer outdoor trip.', icon: 'sunrise', priority: severe ? 'High' : 'Medium', cost: 'No cost',
    },
    {
      time: 'Midday', title: severe ? 'Move your workout indoors' : 'Time outdoor activity thoughtfully', detail: severe ? 'Try a lighter indoor session today. Avoid strenuous outdoor exercise while air is unhealthy.' : 'Choose a route away from heavy traffic when practical.', icon: 'activity', priority: severe ? 'High' : 'Low', cost: 'No cost',
    },
    {
      time: 'At home', title: moderate ? 'Ventilate during cleaner hours' : 'Air out rooms when convenient', detail: 'Compare outdoor conditions before opening windows; use a kitchen exhaust vent while cooking.', icon: 'house', priority: 'Medium', cost: 'No cost',
    },
    {
      time: 'Evening', title: temperature !== null && temperature < 16 ? 'Make indoor comfort the priority' : 'Choose a lower-emission errand', detail: 'Combine nearby errands or share a ride to reduce individual vehicle trips.', icon: 'moon', priority: 'Low', cost: 'No cost',
    },
  ]
}
