import { createRecommendations } from '@/lib/recommendations'
import type { EnvironmentalContext } from '@/lib/routine/schemas'
import { dailyRoutineSchema, type DailyRoutine } from '@/lib/routine/schemas'
import { applyRoutineSafetyRules } from '@/lib/routine/safety'

const ICON_BY_SLOT = ['sunrise', 'activity', 'house', 'moon'] as const

function explanationForItem(context: EnvironmentalContext, slot: string, priority: string): string {
  const aqiPart =
    context.aqi === null
      ? 'without a current AQI reading'
      : `at US AQI ${context.aqi} (${context.aqiLabel})`
  const profilePart =
    context.profile.householdFocus.length > 0
      ? ` considering ${context.profile.householdFocus.join(', ').toLowerCase()}`
      : ''
  return `Rule-based tip for ${slot.toLowerCase()} ${aqiPart}${profilePart}; ${priority.toLowerCase()} priority given your sensitivity (${context.profile.sensitivity}).`
}

export function createRuleBasedDailyRoutine(context: EnvironmentalContext): DailyRoutine {
  const base = createRecommendations(context.aqi, context.temperature)
  const items = base.map((item, index) => ({
    time: item.time,
    title: item.title,
    detail: item.detail,
    explanation: item.explanation || explanationForItem(context, item.time, item.priority),
    icon: ICON_BY_SLOT[index] ?? 'wind',
    priority:
      item.priority === 'High' || item.priority === 'Medium' || item.priority === 'Low'
        ? item.priority
        : ('Medium' as const),
    cost: item.cost,
    affordableAlternative: item.affordableAlternative,
  }))

  const summary =
    context.aqi === null
      ? `A cautious daily rhythm for ${context.city} while live air quality is unavailable.`
      : `A practical daily rhythm for ${context.city} based on ${context.aqiLabel.toLowerCase()} air (US AQI ${context.aqi}).`

  const routine = dailyRoutineSchema.parse({
    summary,
    items,
    safetyNotes: [
      'This plan is general environmental guidance, not medical advice.',
      'Follow local public alerts for immediate health and safety decisions.',
    ],
  })

  return applyRoutineSafetyRules(routine, context)
}
