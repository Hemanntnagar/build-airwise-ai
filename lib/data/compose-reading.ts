import { AQI_STANDARD, FORECAST_HOUR_COUNT, LIVE_SOURCE_LABEL } from '@/lib/data/constants'
import type { OpenMeteoAirResponse, OpenMeteoWeatherResponse } from '@/lib/data/schemas'
import { airReadingSchema, type ValidatedAirReading } from '@/lib/data/schemas'
import { buildPollutantSnapshots } from '@/lib/data/pollutants'
import type { City } from '@/lib/types'

function buildHourlyForecast(air: OpenMeteoAirResponse) {
  const times = air.hourly?.time ?? []
  const values = air.hourly?.us_aqi ?? []
  const now = air.current?.time ? new Date(air.current.time).getTime() : Date.now()

  const upcoming = times
    .map((time, index) => ({
      time: time.slice(11, 16),
      timestamp: new Date(time).getTime(),
      aqi: values[index] ?? null,
    }))
    .filter((item) => item.timestamp >= now)
    .slice(0, FORECAST_HOUR_COUNT)
    .map(({ time, aqi }) => ({ time, aqi }))

  if (upcoming.length > 0) return upcoming

  return times.slice(0, FORECAST_HOUR_COUNT).map((time, index) => ({
    time: time.slice(11, 16),
    aqi: values[index] ?? null,
  }))
}

export function composeLiveAirReading(input: {
  city: City
  air: OpenMeteoAirResponse
  weather: OpenMeteoWeatherResponse
}): ValidatedAirReading {
  const current = input.air.current
  const weatherCurrent = input.weather.current
  const hourly = buildHourlyForecast(input.air)

  const base = {
    city: input.city,
    aqi: current?.us_aqi ?? null,
    aqiStandard: AQI_STANDARD,
    pm25: current?.pm2_5 ?? null,
    pm10: current?.pm10 ?? null,
    ozone: current?.ozone ?? null,
    nitrogenDioxide: current?.nitrogen_dioxide ?? null,
    carbonMonoxide: current?.carbon_monoxide ?? null,
    sulphurDioxide: current?.sulphur_dioxide ?? null,
    temperature: weatherCurrent?.temperature_2m ?? null,
    humidity: weatherCurrent?.relative_humidity_2m ?? null,
    windSpeed: weatherCurrent?.wind_speed_10m ?? null,
    hourly,
    forecastAvailable: hourly.some((point) => point.aqi !== null),
    updatedAt: current?.time ?? new Date().toISOString(),
    source: LIVE_SOURCE_LABEL,
    isDemo: false,
  }

  return airReadingSchema.parse({
    ...base,
    pollutants: buildPollutantSnapshots(base),
  })
}

export function readingHasLiveMeasurements(
  reading: Pick<ValidatedAirReading, 'aqi' | 'pm25'>,
): boolean {
  return reading.aqi !== null || reading.pm25 !== null
}
