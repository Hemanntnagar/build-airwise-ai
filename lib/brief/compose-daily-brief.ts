import { sensitivityExposureThreshold } from '@/lib/forecast/exposure-windows'
import type { ExposureWindow } from '@/lib/forecast/exposure-windows'
import { isSeverePollution, isUnhealthyForSensitiveGroups } from '@/lib/calculations/aqi-thresholds'
import type { LifestyleProfile } from '@/lib/profile/schemas'
import type { AirReading, AqiStatus } from '@/lib/types'

export type DailyEnvironmentalBrief = {
  salutation: string
  lead: string
  bullets: string[]
  windowsLine: string | null
  attribution: string
  generatedAt: string
}

function formatTimestamp(iso: string | null, isDemo: boolean): string {
  if (isDemo || !iso) return 'Sample data · no live timestamp'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return 'Timestamp unavailable'
  return date.toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

function windowSummary(windows: ExposureWindow[]): string | null {
  if (!windows.length) return null
  const best = windows[0]
  if (best.hourCount === 1) {
    return `A cleaner pocket appears around ${best.startLabel} (AQI ~${best.avgAqi}).`
  }
  return `Lower-exposure window: ${best.startLabel}–${best.endLabel} (avg US AQI ${best.avgAqi}, about ${best.hourCount} hours).`
}

export function composeDailyEnvironmentalBrief(input: {
  reading: AirReading
  profile: LifestyleProfile
  status: AqiStatus
  windows: ExposureWindow[]
}): DailyEnvironmentalBrief {
  const { reading, profile, status, windows } = input
  const name = profile.displayName.trim() || 'there'
  const city = reading.city.name
  const aqi = reading.aqi
  const severe = isSeverePollution(aqi)
  const sensitiveBand = isUnhealthyForSensitiveGroups(aqi)
  const threshold = sensitivityExposureThreshold(profile.sensitivity)

  const bullets: string[] = []

  if (severe) {
    bullets.push(
      'Outdoor exertion and long waits beside traffic should stay minimal until conditions ease.',
    )
  } else if (sensitiveBand && profile.sensitivity !== 'none') {
    bullets.push(
      `With ${profile.sensitivity} sensitivity, treat readings above ${threshold} US AQI as a cue to shorten outdoor time.`,
    )
  } else {
    bullets.push('Most people can follow usual routines with occasional AQI checks before longer outings.')
  }

  if (profile.householdFocus.length) {
    bullets.push(`Household focus: ${profile.householdFocus.join(', ')} — prioritize ventilation control when outdoor air spikes.`)
  }

  if (profile.outdoorMinutesTypical > 60 && sensitiveBand) {
    bullets.push(
      `You typically plan ${profile.outdoorMinutesTypical} outdoor minutes; consider splitting that across any cleaner forecast windows.`,
    )
  }

  if (reading.windSpeed !== null && reading.windSpeed >= 15) {
    bullets.push(`Breeze near ${reading.windSpeed} km/h may help disperse local pollution — still follow the index, not wind alone.`)
  }

  const lead =
    aqi === null
      ? `We could not confirm a live index for ${city}; use general precautions until readings return.`
      : severe
        ? `${city} is reading ${status.label.toLowerCase()} at US AQI ${aqi}. Safety-first choices take priority over emissions tweaks today.`
        : `${city} sits in the ${status.label.toLowerCase()} band (US AQI ${aqi}). ${status.advice}`

  return {
    salutation: `Good day, ${name}.`,
    lead,
    bullets: bullets.slice(0, 4),
    windowsLine: windowSummary(windows),
    attribution: reading.source,
    generatedAt: formatTimestamp(reading.updatedAt, reading.isDemo),
  }
}