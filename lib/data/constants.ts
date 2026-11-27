export const AQI_STANDARD = 'US_AQI' as const

export type AqiStandardId = typeof AQI_STANDARD

export const LIVE_SOURCE_LABEL = 'Open-Meteo · Air Quality & Weather'

export const FORECAST_HOUR_COUNT = 12

/** Server-side cache TTL aligned with upstream revalidation. */
export const READING_CACHE_TTL_MS = 15 * 60 * 1000

export const UPSTREAM_FETCH_TIMEOUT_MS = 9000

export const OPEN_METEO_AIR_BASE = 'https://air-quality-api.open-meteo.com/v1/air-quality'

export const OPEN_METEO_WEATHER_BASE = 'https://api.open-meteo.com/v1/forecast'

export const OPEN_METEO_GEOCODING_BASE = 'https://geocoding-api.open-meteo.com/v1/search'
