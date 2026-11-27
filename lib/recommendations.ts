import { isSeverePollution, isUnhealthyForSensitiveGroups } from '@/lib/calculations/aqi-thresholds'
import type { Recommendation } from '@/lib/types'

export function createRecommendations(
  aqi: number | null,
  temperature: number | null,
): Recommendation[] {
  const severe = isSeverePollution(aqi)
  const moderate = isUnhealthyForSensitiveGroups(aqi)
  return [
    {
      time: 'Morning',
      title: severe
        ? 'Keep the morning commute low-exposure'
        : 'Check conditions before heading out',
      detail: severe
        ? 'Choose transit or carpool with windows closed; avoid waiting beside busy roads.'
        : 'Review the latest AQI before planning a longer outdoor trip.',
      icon: 'sunrise',
      priority: severe ? 'High' : 'Medium',
      cost: 'No cost',
      affordableAlternative: severe
        ? 'Public transit or carpool (often lower than solo driving cost)'
        : 'Combine errands on one transit or carpool trip',
      explanation: severe
        ? 'Unhealthy AQI prioritizes limiting inhaled pollution on the commute over shaving emissions.'
        : 'A quick AQI check avoids planning a long outdoor window during an unexpected spike.',
    },
    {
      time: 'Midday',
      title: severe ? 'Move your workout indoors' : 'Time outdoor activity thoughtfully',
      detail: severe
        ? 'Try a lighter indoor session today. Avoid strenuous outdoor exercise while air is unhealthy.'
        : 'Choose a route away from heavy traffic when practical.',
      icon: 'activity',
      priority: severe ? 'High' : 'Low',
      cost: 'No cost',
      affordableAlternative: severe
        ? 'Indoor body-weight or light yoga (no equipment)'
        : 'Park route away from arterial roads',
      explanation: severe
        ? 'Safety rules override sustainability: elevated AQI makes outdoor exertion a higher priority to avoid.'
        : 'Midday traffic can raise local exposure even when regional AQI is moderate.',
    },
    {
      time: 'At home',
      title: moderate ? 'Ventilate during cleaner hours' : 'Air out rooms when convenient',
      detail:
        moderate && severe
          ? 'Keep windows closed while outdoor air is unhealthy; use kitchen exhaust and filtration instead.'
          : 'Compare outdoor conditions before opening windows; use a kitchen exhaust vent while cooking.',
      icon: 'house',
      priority: severe ? 'High' : 'Medium',
      cost: 'No cost',
      affordableAlternative: 'Run existing exhaust fans — no new hardware required',
      explanation: severe
        ? 'Infiltration control takes priority over “fresh air” when outdoor AQI is in the unhealthy range.'
        : 'Short ventilation when outdoor air is cleaner reduces indoor buildup.',
    },
    {
      time: 'Evening',
      title: severe
        ? 'Keep evening plans indoors or low-exposure'
        : temperature !== null && temperature < 16
          ? 'Make indoor comfort the priority'
          : 'Choose a lower-emission errand',
      detail: severe
        ? 'Postpone optional outdoor errands; if you must go out, keep trips short and away from busy roads.'
        : temperature !== null && temperature < 16
          ? 'Layer up indoors and seal drafts before considering a long outdoor errand.'
          : 'Combine nearby errands or share a ride to reduce individual vehicle trips.',
      icon: 'moon',
      priority: severe ? 'High' : 'Low',
      cost: 'No cost',
      affordableAlternative: severe
        ? 'Defer non-essential trips (free) or one shared ride instead of several solo starts'
        : 'Walk or cycle short hops when AQI is favorable',
      explanation: severe
        ? 'Severe pollution blocks lower-emission outdoor errands from headline priority; exposure reduction comes first.'
        : temperature !== null && temperature < 16
          ? 'Comfort and safety on cold evenings outweigh marginal commute emissions tweaks.'
          : 'Bundling trips cuts tailpipe emissions when air is healthy enough for flexible outdoor time.',
    },
  ]
}
