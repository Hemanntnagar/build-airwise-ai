import type { PollutantLevel, PollutantSnapshot } from '@/lib/data/schemas'
import type { AirReading } from '@/lib/types'

type PollutantDefinition = {
  key: PollutantSnapshot['key']
  label: string
  unit: string
  thresholds: [number, number, number]
}

/** WHO-inspired cutoffs for visualization bands (µg/m³ unless noted). */
const POLLUTANT_DEFINITIONS: PollutantDefinition[] = [
  { key: 'pm25', label: 'PM2.5', unit: 'µg/m³', thresholds: [12, 35, 55] },
  { key: 'pm10', label: 'PM10', unit: 'µg/m³', thresholds: [20, 50, 100] },
  { key: 'nitrogenDioxide', label: 'Nitrogen dioxide', unit: 'µg/m³', thresholds: [25, 50, 100] },
  { key: 'ozone', label: 'Ozone', unit: 'µg/m³', thresholds: [60, 100, 160] },
  {
    key: 'carbonMonoxide',
    label: 'Carbon monoxide',
    unit: 'µg/m³',
    thresholds: [4400, 9400, 15400],
  },
  { key: 'sulphurDioxide', label: 'Sulphur dioxide', unit: 'µg/m³', thresholds: [20, 40, 80] },
]

export function classifyPollutantLevel(
  value: number | null,
  thresholds: [number, number, number],
): PollutantLevel {
  if (value === null || !Number.isFinite(value)) return 'unavailable'
  if (value <= thresholds[0]) return 'low'
  if (value <= thresholds[1]) return 'moderate'
  if (value <= thresholds[2]) return 'high'
  return 'very_high'
}

export function buildPollutantSnapshots(
  reading: Pick<AirReading, PollutantSnapshot['key']>,
): PollutantSnapshot[] {
  return POLLUTANT_DEFINITIONS.map((definition) => {
    const value = reading[definition.key]
    return {
      key: definition.key,
      label: definition.label,
      value,
      unit: definition.unit,
      level: classifyPollutantLevel(value, definition.thresholds),
    }
  })
}

export function pollutantLevelTone(level: PollutantLevel): string {
  switch (level) {
    case 'low':
      return 'green'
    case 'moderate':
      return 'yellow'
    case 'high':
      return 'orange'
    case 'very_high':
      return 'red'
    default:
      return 'slate'
  }
}

export const PRIMARY_POLLUTANT_KEYS = ['pm25', 'pm10', 'nitrogenDioxide', 'ozone'] as const

export type PrimaryPollutantKey = (typeof PRIMARY_POLLUTANT_KEYS)[number]
