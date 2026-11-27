import {
  OPEN_METEO_AIR_BASE,
  FORECAST_HOUR_COUNT,
} from '@/lib/data/constants'
import { fetchJson } from '@/lib/data/fetch-json'
import {
  openMeteoAirResponseSchema,
  type OpenMeteoAirResponse,
} from '@/lib/data/schemas'

export function buildAirQualityUrl(latitude: number, longitude: number): string {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current:
      'us_aqi,pm2_5,pm10,ozone,nitrogen_dioxide,carbon_monoxide,sulphur_dioxide',
    hourly: 'us_aqi',
    forecast_days: '1',
    timezone: 'auto',
  })
  return `${OPEN_METEO_AIR_BASE}?${params.toString()}`
}

export async function fetchOpenMeteoAirQuality(
  latitude: number,
  longitude: number,
): Promise<
  | { ok: true; payload: OpenMeteoAirResponse; forecastPoints: number }
  | { ok: false; reason: string }
> {
  const response = await fetchJson<unknown>(buildAirQualityUrl(latitude, longitude))
  if (!response.ok) {
    return { ok: false, reason: 'Air quality upstream request failed' }
  }

  const parsed = openMeteoAirResponseSchema.safeParse(response.data)
  if (!parsed.success) {
    return { ok: false, reason: 'Air quality upstream response failed validation' }
  }

  const times = parsed.data.hourly?.time ?? []
  const values = parsed.data.hourly?.us_aqi ?? []
  const forecastPoints = Math.min(
    Math.max(times.length, values.length),
    FORECAST_HOUR_COUNT,
  )

  return { ok: true, payload: parsed.data, forecastPoints }
}