import { isSeverePollution, isUnhealthyForSensitiveGroups } from '@/lib/calculations/aqi-thresholds'

export type IndoorAirTip = {
  title: string
  detail: string
  explanation: string
  cost: 'No cost' | 'Low'
}

export type IndoorAirGuidance = {
  ventilation: 'keep_closed' | 'brief_exchange' | 'ventilate_when_lower'
  tips: IndoorAirTip[]
  safetyNote: string
}

export type IndoorAirGuidanceInput = {
  aqi: number | null
  pm25: number | null
  humidity: number | null
  hasIndoorPurifier: boolean
}

/**
 * Rule-based indoor guidance derived from outdoor readings (no indoor sensor).
 */
export function createIndoorAirGuidance(input: IndoorAirGuidanceInput): IndoorAirGuidance {
  const severe = isSeverePollution(input.aqi)
  const sensitive = isUnhealthyForSensitiveGroups(input.aqi)

  let ventilation: IndoorAirGuidance['ventilation'] = 'ventilate_when_lower'
  if (severe) ventilation = 'keep_closed'
  else if (sensitive) ventilation = 'brief_exchange'

  const tips: IndoorAirTip[] = [
    {
      title: severe ? 'Keep windows closed during peaks' : 'Ventilate strategically',
      detail: severe
        ? 'Outdoor air is unhealthy; limit open windows and rely on filtration or exhaust fans indoors.'
        : 'Open windows when outdoor AQI is lower, often in early morning; close during traffic peaks.',
      explanation: severe
        ? 'Safety rules prioritize limiting outdoor pollutant infiltration over energy-saving ventilation.'
        : 'Brief ventilation when outdoor air is cleaner reduces stale indoor buildup without long high-AQI intake.',
      cost: 'No cost',
    },
    {
      title: 'Use kitchen exhaust while cooking',
      detail:
        'Run a vent or open exhaust when frying or using a gas stove; smoke adds particulates indoors.',
      explanation: 'Cooking is a common indoor PM source independent of outdoor AQI.',
      cost: 'No cost',
    },
    {
      title: input.hasIndoorPurifier
        ? 'Run your purifier on high during peaks'
        : 'Keep dust and smoke down',
      detail: input.hasIndoorPurifier
        ? 'Use the highest practical fan speed while outdoor AQI is elevated, then step down later.'
        : 'Damp-wipe surfaces, avoid indoor smoke, and skip ozone-generating “air cleaners.”',
      explanation: input.hasIndoorPurifier
        ? 'Your profile notes a purifier; filtration helps when windows stay closed on unhealthy days.'
        : 'Source control and cleaning reduce particulates when filtration hardware is unavailable.',
      cost: input.hasIndoorPurifier ? 'Low' : 'No cost',
    },
  ]

  if (input.humidity !== null && input.humidity > 65) {
    tips.push({
      title: 'Watch indoor humidity',
      detail: 'High humidity can support mold growth; use exhaust fans in bathrooms and kitchens.',
      explanation: `Outdoor reading includes ${input.humidity}% humidity — moisture control complements particulate reductions.`,
      cost: 'No cost',
    })
  }

  const pmText =
    input.pm25 === null
      ? 'PM2.5 unavailable'
      : `PM2.5 about ${input.pm25.toFixed(1)} µg/m³ outdoors`
  const safetyNote = severe
    ? `Unhealthy outdoor air (${pmText}). Indoor tips support comfort; follow local public-health alerts for health decisions.`
    : `Outdoor ${pmText}. These steps are educational, not a medical or indoor measurement.`

  return { ventilation, tips, safetyNote }
}
