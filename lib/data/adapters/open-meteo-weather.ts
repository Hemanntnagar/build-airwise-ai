import { OPEN_METEO_WEATHER_BASE } from '@/lib/data/constants'
import { fetchJson } from '@/lib/data/fetch-json'
import {
  openMeteoWeatherResponseSchema,
  type OpenMeteoWeatherResponse,
} from '@/lib/data/schemas'

export function buildWeatherUrl(latitude: number, longitude: number): string {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,relative_humidity_2m,wind_speed_10m',
    forecast_days: '1',
    timezone: 'auto',
  })
  return `${OPEN_METEO_WEATHER_BASE}?${params.toString()}`
}

export async function fetchOpenMeteoWeather(
  latitude: number,
  longitude: number,
): Promise<{ ok: true; payload: OpenMeteoWeatherResponse } | { ok: false; reason: string }> {
  const response = await fetchJson<unknown>(buildWeatherUrl(latitude, longitude))
  if (!response.ok) {
    return { ok: false, reason: 'Weather upstream request failed' }
  }

  const parsed = openMeteoWeatherResponseSchema.safeParse(response.data)
  if (!parsed.success) {
    return { ok: false, reason: 'Weather upstream response failed validation' }
  }

  return { ok: true, payload: parsed.data }
}