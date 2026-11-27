import { CITIES } from '@/lib/cities'
import { AQI_STANDARD } from '@/lib/data/constants'
import { buildPollutantSnapshots } from '@/lib/data/pollutants'
import type { AirReading, City } from '@/lib/types'

/** Visible label for every sample value that is not a live measurement. */
export const DEMO_DATA_LABEL = 'DEMO DATA'

export const DEMO_SOURCE_LABEL = 'DEMO DATA · Labeled sample dataset (not a live reading)'

export const DEMO_FOOTER_LABEL = 'DEMO DATA · Labeled sample data, not live'

export const DEMO_UNAVAILABLE_NOTICE =
  'Live readings could not be reached. Showing clearly labeled sample data instead.'

const SAMPLE_HOURLY = [52, 59, 70, 82, 91, 106, 123, 144, 160, 168, 161, 149, 136, 122, 108, 95]

const SAMPLE_AQI: Record<string, number> = {
  'New Delhi': 168,
  Bhopal: 92,
  Mumbai: 81,
  Bengaluru: 67,
}

export function createDemoReading(city: City): AirReading {
  const baseline = SAMPLE_AQI[city.name] ?? 67
  const hourly = SAMPLE_HOURLY.map((aqi, index) => ({
    time: `${String((index + 5) % 24).padStart(2, '0')}:00`,
    aqi: Math.max(30, aqi + (city.name === 'New Delhi' ? 0 : -55)),
  }))
  const base = {
    city,
    aqi: baseline,
    aqiStandard: AQI_STANDARD,
    pm25: city.name === 'New Delhi' ? 82.4 : 24.8,
    pm10: city.name === 'New Delhi' ? 126 : 49,
    ozone: 18,
    nitrogenDioxide: 23,
    carbonMonoxide: 224,
    sulphurDioxide: 8,
    temperature: 22,
    humidity: 48,
    windSpeed: 7,
    hourly,
    forecastAvailable: hourly.some((point) => point.aqi !== null),
    updatedAt: null,
    source: DEMO_SOURCE_LABEL,
    isDemo: true,
  }
  return {
    ...base,
    pollutants: buildPollutantSnapshots(base),
  }
}

export function createDemoReadings(): AirReading[] {
  return CITIES.map((city) => createDemoReading(city))
}

export const DEMO_COMMUNITY_CHALLENGES = [
  {
    id: 'combine-errands',
    title: 'Combine nearby errands',
    detail: 'Plan one shared trip instead of several separate starts.',
  },
  {
    id: 'skip-idling',
    title: 'Skip unnecessary idling',
    detail: 'Switch off the engine while safely parked.',
  },
  {
    id: 'walk-short-trip',
    title: 'Choose a short active trip',
    detail: 'Walk or cycle when the route and outdoor conditions feel suitable.',
  },
] as const

export const DEMO_COMMUNITY_NOTICE =
  'DEMO DATA · Community-wide totals are not available in this demo. No personal location or profile is shared.'

export const DEMO_INDOOR_TIPS = [
  {
    title: 'Ventilate strategically',
    detail: 'Open windows when outdoor air is cleaner; keep them closed during high readings.',
  },
  {
    title: 'Use kitchen exhaust',
    detail: 'Run a vent while cooking, especially when frying or using a gas stove.',
  },
  {
    title: 'Keep dust down',
    detail: 'Damp-wipe surfaces and avoid indoor smoke; skip ozone-generating devices.',
  },
] as const

export const DEMO_SUGGESTED_PROMPTS = [
  {
    label: 'Is it a good time for a walk today?',
    prompt: 'Is it a good time for a walk today?',
  },
  {
    label: 'How can I improve indoor air?',
    prompt: 'What can I do to improve indoor air?',
  },
  {
    label: 'What does PM2.5 mean?',
    prompt: 'What does the PM2.5 reading mean?',
  },
] as const
