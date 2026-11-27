import { AQI_STANDARD } from '@/lib/data/constants'
import { createDemoReading } from '@/data/demo-air-quality'
import { buildPollutantSnapshots } from '@/lib/data/pollutants'
import { airReadingSchema, type ValidatedAirReading } from '@/lib/data/schemas'
import type { City } from '@/lib/types'

export function createFallbackReading(city: City): ValidatedAirReading {
  const demo = createDemoReading(city)
  return airReadingSchema.parse({
    ...demo,
    aqiStandard: AQI_STANDARD,
    forecastAvailable: demo.hourly.some((point) => point.aqi !== null),
    pollutants: buildPollutantSnapshots(demo),
  })
}
