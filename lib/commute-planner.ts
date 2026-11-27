import { calculateEmissions, TRANSPORT_MODE_LABELS } from '@/lib/emissions'
import { calculateCommuteExposure } from '@/lib/exposure'
import { isSeverePollution } from '@/lib/calculations/aqi-thresholds'
import { TRANSPORT_MODES, type TransportMode } from '@/lib/types'

export type CostBand = 'No cost' | 'Low' | 'Moderate'

export type CommuteAlternative = {
  mode: TransportMode
  label: string
  weeklyEmissionsKg: number
  weeklyExposureIndex: number
  costBand: CostBand
  explanation: string
  /** When true, sustainability benefit is shown but safety cautions take headline priority. */
  safetyCaution: string | null
}

export type GreenCommutePlanInput = {
  distanceKm: number
  tripsPerWeek: number
  occupancy: number
  currentMode: TransportMode
  aqi: number | null
}

export type GreenCommutePlan = {
  safetyFirst: boolean
  current: CommuteAlternative
  /** Affordable options ranked for the active policy (safety-first vs emissions-first). */
  affordableAlternatives: CommuteAlternative[]
  comparisonChart: { label: string; emissionsKg: number; exposureIndex: number }[]
  headline: string
  headlineExplanation: string
}

const COST_BY_MODE: Record<TransportMode, CostBand> = {
  walk: 'No cost',
  cycle: 'Low',
  transit: 'Low',
  carpool: 'Low',
  car: 'Moderate',
  motorcycle: 'Moderate',
  ev: 'Moderate',
}

const ACTIVE_MODES: TransportMode[] = ['walk', 'cycle']

function buildAlternative(input: GreenCommutePlanInput, mode: TransportMode): CommuteAlternative {
  const emissions = calculateEmissions({
    distanceKm: input.distanceKm,
    tripsPerWeek: input.tripsPerWeek,
    occupancy: input.occupancy,
    mode,
  })
  const exposure = calculateCommuteExposure({
    distanceKm: input.distanceKm,
    tripsPerWeek: input.tripsPerWeek,
    occupancy: input.occupancy,
    mode,
    aqi: input.aqi,
  })

  const severe = isSeverePollution(input.aqi)
  let safetyCaution: string | null = null
  if (severe && ACTIVE_MODES.includes(mode)) {
    safetyCaution =
      'Air is unhealthy; active commutes can increase inhaled pollution near traffic. Prefer enclosed transit or a shared vehicle with windows closed unless the route is very short and away from heavy traffic.'
  } else if (severe && (mode === 'motorcycle' || mode === 'car')) {
    safetyCaution =
      'Keep windows closed, use recirculated air in heavy traffic, and limit outdoor waiting time at busy roads.'
  } else if (severe) {
    safetyCaution =
      'Severe pollution: follow local official alerts and prioritize lower exposure before CO₂ savings.'
  }

  const emissionPart = `${emissions.weeklyKg.toFixed(2)} kg CO₂e/week`
  const exposurePart = `exposure index ${exposure.weeklyIndex}`
  const explanation = `${TRANSPORT_MODE_LABELS[mode]}: about ${emissionPart} and illustrative ${exposurePart}. ${exposure.explanation}`

  return {
    mode,
    label: TRANSPORT_MODE_LABELS[mode],
    weeklyEmissionsKg: emissions.weeklyKg,
    weeklyExposureIndex: exposure.weeklyIndex,
    costBand: COST_BY_MODE[mode],
    explanation,
    safetyCaution,
  }
}

function rankAlternatives(
  alternatives: CommuteAlternative[],
  safetyFirst: boolean,
  currentMode: TransportMode,
): CommuteAlternative[] {
  const filtered = alternatives.filter((item) => item.mode !== currentMode)
  const affordable = filtered.filter((item) => item.costBand !== 'Moderate')

  const pool = affordable.length > 0 ? affordable : filtered

  return [...pool].sort((a, b) => {
    if (safetyFirst) {
      if (a.weeklyExposureIndex !== b.weeklyExposureIndex) {
        return a.weeklyExposureIndex - b.weeklyExposureIndex
      }
      return a.weeklyEmissionsKg - b.weeklyEmissionsKg
    }
    if (a.weeklyEmissionsKg !== b.weeklyEmissionsKg) {
      return a.weeklyEmissionsKg - b.weeklyEmissionsKg
    }
    return a.weeklyExposureIndex - b.weeklyExposureIndex
  })
}

/**
 * Builds a green commute plan with chart-ready comparison rows and ranked affordable alternatives.
 */
export function planGreenCommute(input: GreenCommutePlanInput): GreenCommutePlan {
  const safetyFirst = isSeverePollution(input.aqi)
  const current = buildAlternative(input, input.currentMode)
  const allModes = TRANSPORT_MODES.map((mode) => buildAlternative(input, mode))
  const affordableAlternatives = rankAlternatives(allModes, safetyFirst, input.currentMode).slice(
    0,
    3,
  )

  const comparisonChart = [current, ...affordableAlternatives].map((item) => ({
    label: item.label,
    emissionsKg: Number(item.weeklyEmissionsKg.toFixed(2)),
    exposureIndex: item.weeklyExposureIndex,
  }))

  const top = affordableAlternatives[0]
  const headline = safetyFirst
    ? 'Safety-first commute options for unhealthy air'
    : 'Lower-emission commute options'
  const headlineExplanation = safetyFirst
    ? top
      ? `Severe pollution rules prioritize lower illustrative exposure (${top.label}) before CO₂ savings. ${top.safetyCaution ?? 'Follow local official alerts for immediate decisions.'}`
      : 'Severe pollution rules prioritize lower exposure before sustainability suggestions.'
    : top
      ? `Ranked by estimated weekly CO₂e, then exposure. Best affordable shift: ${top.label} (${top.weeklyEmissionsKg.toFixed(2)} kg/week).`
      : 'Compare modes using the chart; actual vehicles and routes vary.'

  return {
    safetyFirst,
    current,
    affordableAlternatives,
    comparisonChart,
    headline,
    headlineExplanation,
  }
}
