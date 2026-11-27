import type { AqiStandardId } from '@/lib/data/constants'
import type { PollutantSnapshot } from '@/lib/data/schemas'

export type City = {
  name: string
  region: string
  latitude: number
  longitude: number
}

export type HourlyForecastPoint = {
  time: string
  aqi: number | null
}

export type AirReading = {
  city: City
  aqi: number | null
  aqiStandard: AqiStandardId
  pm25: number | null
  pm10: number | null
  ozone: number | null
  nitrogenDioxide: number | null
  carbonMonoxide: number | null
  sulphurDioxide: number | null
  temperature: number | null
  humidity: number | null
  windSpeed: number | null
  hourly: HourlyForecastPoint[]
  forecastAvailable: boolean
  updatedAt: string | null
  source: string
  isDemo: boolean
  pollutants: PollutantSnapshot[]
}

export type AirQualityLoadState = {
  reading: AirReading
  loading: boolean
  liveError: string
  cacheHit: boolean
  usedFallback: boolean
}

export type AqiStatus = {
  label: string
  description: string
  color: string
  advice: string
}

export const TRANSPORT_MODES = [
  'car',
  'motorcycle',
  'transit',
  'carpool',
  'walk',
  'cycle',
  'ev',
] as const

export type TransportMode = (typeof TRANSPORT_MODES)[number]

export type AssistantLanguage = 'en' | 'hi' | 'hinglish'

export type Recommendation = {
  time: string
  title: string
  detail: string
  icon: string
  priority: string
  cost: string
  explanation: string
  affordableAlternative: string
}
