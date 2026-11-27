import { z } from 'zod'
import { AQI_STANDARD } from '@/lib/data/constants'
import type { City } from '@/lib/types'

const nullableFiniteNumber = z
  .union([z.number().finite(), z.null()])
  .optional()
  .transform((value) => value ?? null)

export const openMeteoAirResponseSchema = z.object({
  current: z
    .object({
      time: z.string().optional(),
      us_aqi: nullableFiniteNumber,
      pm2_5: nullableFiniteNumber,
      pm10: nullableFiniteNumber,
      ozone: nullableFiniteNumber,
      nitrogen_dioxide: nullableFiniteNumber,
      carbon_monoxide: nullableFiniteNumber,
      sulphur_dioxide: nullableFiniteNumber,
    })
    .optional(),
  hourly: z
    .object({
      time: z.array(z.string()),
      us_aqi: z.array(nullableFiniteNumber),
    })
    .optional(),
})

export const openMeteoWeatherResponseSchema = z.object({
  current: z
    .object({
      temperature_2m: nullableFiniteNumber,
      relative_humidity_2m: nullableFiniteNumber,
      wind_speed_10m: nullableFiniteNumber,
    })
    .optional(),
})

export const geocodingResultSchema = z.object({
  id: z.number(),
  name: z.string(),
  latitude: z.number().finite(),
  longitude: z.number().finite(),
  country: z.string().optional(),
  country_code: z.string().optional(),
  admin1: z.string().optional(),
})

export const openMeteoGeocodingResponseSchema = z.object({
  results: z.array(geocodingResultSchema).optional(),
})

export const citySchema = z.object({
  name: z.string().min(1),
  region: z.string().min(1),
  latitude: z.number().finite(),
  longitude: z.number().finite(),
})

export const hourlyForecastPointSchema = z.object({
  time: z.string(),
  aqi: z.number().finite().nullable(),
})

export const pollutantLevelSchema = z.enum(['low', 'moderate', 'high', 'very_high', 'unavailable'])

export const pollutantSnapshotSchema = z.object({
  key: z.enum([
    'pm25',
    'pm10',
    'ozone',
    'nitrogenDioxide',
    'carbonMonoxide',
    'sulphurDioxide',
  ]),
  label: z.string(),
  value: z.number().finite().nullable(),
  unit: z.string(),
  level: pollutantLevelSchema,
})

export const airReadingSchema = z.object({
  city: citySchema,
  aqi: z.number().finite().nullable(),
  aqiStandard: z.literal(AQI_STANDARD),
  pm25: z.number().finite().nullable(),
  pm10: z.number().finite().nullable(),
  ozone: z.number().finite().nullable(),
  nitrogenDioxide: z.number().finite().nullable(),
  carbonMonoxide: z.number().finite().nullable(),
  sulphurDioxide: z.number().finite().nullable(),
  temperature: z.number().finite().nullable(),
  humidity: z.number().finite().nullable(),
  windSpeed: z.number().finite().nullable(),
  hourly: z.array(hourlyForecastPointSchema),
  forecastAvailable: z.boolean(),
  updatedAt: z.string().nullable(),
  source: z.string(),
  isDemo: z.boolean(),
  pollutants: z.array(pollutantSnapshotSchema),
})

export type OpenMeteoAirResponse = z.infer<typeof openMeteoAirResponseSchema>
export type OpenMeteoWeatherResponse = z.infer<typeof openMeteoWeatherResponseSchema>
export type GeocodingResult = z.infer<typeof geocodingResultSchema>
export type PollutantLevel = z.infer<typeof pollutantLevelSchema>
export type PollutantSnapshot = z.infer<typeof pollutantSnapshotSchema>
export type ValidatedAirReading = z.infer<typeof airReadingSchema>

export function parseAirReading(payload: unknown): ValidatedAirReading {
  return airReadingSchema.parse(payload)
}

export function cityFromGeocodingResult(result: GeocodingResult): City {
  const region =
    [result.admin1, result.country].filter(Boolean).join(', ') ||
    result.country_code ||
    'Unknown'
  return {
    name: result.name,
    region,
    latitude: result.latitude,
    longitude: result.longitude,
  }
}