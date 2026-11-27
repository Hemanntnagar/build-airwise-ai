import type { EnvironmentalContext } from '@/lib/routine/schemas'
import { dailyRoutineSchema, type DailyRoutine } from '@/lib/routine/schemas'

const MEDICAL_CLAIM_PATTERN =
  /\b(cure|diagnos(e|is)|prescri(be|ption)|guarantee(?:d)?|completely safe|no risk|will prevent)\b/i

const UNSAFE_OUTDOOR_EXERCISE =
  /\b(outdoor (strenuous |vigorous )?(workout|exercise|run|jog)|go (for a )?run outside)\b/i

function unhealthyAqi(aqi: number | null): boolean {
  return aqi !== null && aqi > 150
}

function sensitiveDay(context: EnvironmentalContext): boolean {
  const { profile, aqi } = context
  if (profile.sensitivity === 'high') return true
  if (profile.sensitivity === 'moderate' && aqi !== null && aqi > 100) return true
  if (profile.householdFocus.length > 0 && aqi !== null && aqi > 100) return true
  return unhealthyAqi(aqi)
}

function scrubUnsafeText(text: string, context: EnvironmentalContext): string {
  if (!unhealthyAqi(context.aqi)) return text
  if (UNSAFE_OUTDOOR_EXERCISE.test(text)) {
    return 'Keep strenuous exercise indoors while air quality is unhealthy. Choose lighter indoor movement instead.'
  }
  return text.replace(MEDICAL_CLAIM_PATTERN, 'general guidance')
}

export function applyRoutineSafetyRules(
  routine: DailyRoutine,
  context: EnvironmentalContext,
): DailyRoutine {
  const parsed = dailyRoutineSchema.parse(routine)
  const mustElevatePriority = sensitiveDay(context)

  const items = parsed.items.map((item) => {
    let title = scrubUnsafeText(item.title, context)
    let detail = scrubUnsafeText(item.detail, context)
    let explanation = scrubUnsafeText(item.explanation, context)
    let priority = item.priority

    if (mustElevatePriority && (item.icon === 'sunrise' || item.icon === 'activity')) {
      priority = 'High'
    }
    if (
      unhealthyAqi(context.aqi) &&
      item.icon === 'activity' &&
      !/indoor/i.test(`${title} ${detail}`)
    ) {
      title = 'Move your workout indoors'
      detail =
        'Air is unhealthy for prolonged outdoor exertion. Prefer a lighter indoor session and recheck conditions later.'
      explanation =
        'Elevated AQI and your profile settings restrict outdoor strenuous activity recommendations.'
      priority = 'High'
    }

    return {
      ...item,
      title,
      detail,
      explanation,
      priority,
    }
  })

  const safetyNotes = [...parsed.safetyNotes]
  if (unhealthyAqi(context.aqi) && !safetyNotes.some((note) => /unhealthy/i.test(note))) {
    safetyNotes.push(
      'Current air quality is unhealthy; treat outdoor exertion as optional and follow local official alerts.',
    )
  }
  if (context.isDemo && !safetyNotes.some((note) => /demo/i.test(note))) {
    safetyNotes.push(
      'This plan used illustrative demo air readings — verify live conditions before acting.',
    )
  }

  return dailyRoutineSchema.parse({
    summary: scrubUnsafeText(parsed.summary, context),
    items,
    safetyNotes: safetyNotes.slice(0, 4),
  })
}
