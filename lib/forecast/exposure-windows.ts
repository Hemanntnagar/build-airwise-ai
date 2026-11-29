import { AQI_MODERATE_MAX } from '@/lib/calculations/aqi-thresholds'
import type { HourlyForecastPoint } from '@/lib/types'

export type ExposureWindow = {
  startTime: string
  endTime: string
  startLabel: string
  endLabel: string
  hourCount: number
  minAqi: number
  maxAqi: number
  avgAqi: number
}

function parsePointTime(time: string): Date | null {
  const parsed = new Date(time)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

function formatWindowLabel(date: Date): string {
  return date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}

type SeriesPoint = { time: string; aqi: number; date: Date }

function validSeries(hourly: HourlyForecastPoint[]): SeriesPoint[] {
  return hourly
    .map((point) => {
      if (point.aqi === null || !Number.isFinite(point.aqi)) return null
      const date = parsePointTime(point.time)
      if (!date) return null
      return { time: point.time, aqi: point.aqi, date }
    })
    .filter((point): point is SeriesPoint => point !== null)
    .sort((a, b) => a.date.getTime() - b.date.getTime())
}

function buildWindow(segment: SeriesPoint[]): ExposureWindow {
  const aqis = segment.map((point) => point.aqi)
  const minAqi = Math.min(...aqis)
  const maxAqi = Math.max(...aqis)
  const avgAqi = Number((aqis.reduce((sum, value) => sum + value, 0) / aqis.length).toFixed(1))
  const start = segment[0]
  const end = segment[segment.length - 1]

  return {
    startTime: start.time,
    endTime: end.time,
    startLabel: formatWindowLabel(start.date),
    endLabel: formatWindowLabel(end.date),
    hourCount: segment.length,
    minAqi,
    maxAqi,
    avgAqi,
  }
}

/**
 * Finds contiguous hourly spans at or below a US AQI threshold — useful for outdoor timing.
 */
export function findLowerExposureWindows(
  hourly: HourlyForecastPoint[],
  options?: {
    maxAqi?: number
    minHours?: number
    limit?: number
  },
): ExposureWindow[] {
  const maxAqi = options?.maxAqi ?? AQI_MODERATE_MAX
  const minHours = options?.minHours ?? 2
  const limit = options?.limit ?? 4
  const series = validSeries(hourly)

  const windows: ExposureWindow[] = []
  let segment: SeriesPoint[] = []

  const flush = () => {
    if (segment.length >= minHours) {
      windows.push(buildWindow(segment))
    }
    segment = []
  }

  for (const point of series) {
    if (point.aqi <= maxAqi) {
      segment.push(point)
    } else {
      flush()
    }
  }
  flush()

  windows.sort((a, b) => a.avgAqi - b.avgAqi || b.hourCount - a.hourCount)
  return windows.slice(0, limit)
}

export function sensitivityExposureThreshold(sensitivity: 'none' | 'mild' | 'moderate' | 'high'): number {
  switch (sensitivity) {
    case 'high':
      return 50
    case 'moderate':
      return 75
    case 'mild':
      return 90
    default:
      return AQI_MODERATE_MAX
  }
}