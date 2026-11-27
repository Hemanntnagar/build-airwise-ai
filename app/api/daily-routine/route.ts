import { generateText, Output } from 'ai'
import { NextRequest, NextResponse } from 'next/server'
import { createAirWiseRateLimiter, getRequestClientIp } from '@/lib/api/rate-limit'
import { formatEnvironmentalContextForPrompt } from '@/lib/routine/context'
import { createRuleBasedDailyRoutine } from '@/lib/routine/fallback'
import { applyRoutineSafetyRules } from '@/lib/routine/safety'
import {
  dailyRoutineRequestSchema,
  dailyRoutineSchema,
  dailyRoutineResponseSchema,
} from '@/lib/routine/schemas'

const rateLimiter = createAirWiseRateLimiter('airwise:daily-routine', 6, '1 m')

export async function POST(request: NextRequest) {
  const clientIp = getRequestClientIp(request)
  if (rateLimiter) {
    if (!clientIp) {
      return NextResponse.json({ error: 'Unable to verify request source' }, { status: 400 })
    }
    try {
      const { success } = await rateLimiter.limit(clientIp)
      if (!success) {
        return NextResponse.json({ error: 'Too many requests. Try again shortly.' }, { status: 429 })
      }
    } catch {
      return NextResponse.json({ error: 'Routine generator is temporarily unavailable' }, { status: 503 })
    }
  }

  const rawBody = await request.text()
  if (new TextEncoder().encode(rawBody).byteLength > 8192) {
    return NextResponse.json({ error: 'Request is too large' }, { status: 413 })
  }

  let body: unknown
  try {
    body = JSON.parse(rawBody)
  } catch {
    body = null
  }

  const parsed = dailyRoutineRequestSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid environmental or profile context' }, { status: 400 })
  }

  const context = parsed.data
  const ruleFallback = () =>
    dailyRoutineResponseSchema.parse({
      ...createRuleBasedDailyRoutine(context),
      source: 'rules' as const,
    })

  if (!rateLimiter) {
    return NextResponse.json(ruleFallback())
  }

  const contextBlock = formatEnvironmentalContextForPrompt(context)
  try {
    const { output } = await generateText({
      model: 'google/gemini-2.5-flash',
      output: Output.object({ schema: dailyRoutineSchema }),
      system: `You are AirWise, an environmental planning assistant. Create a personalized daily rhythm using the provided real environmental context and lifestyle profile.

Rules (must follow):
- Output practical, non-medical environmental guidance only.
- Never diagnose, prescribe, or claim health outcomes.
- If US AQI is above 150, do not recommend strenuous outdoor exercise; prefer indoor alternatives.
- If sensitivity is high or household focus includes vulnerable groups, be more cautious when AQI exceeds 100.
- Each item must include an explainable "explanation" field tying the tip to AQI, weather, and profile inputs.
- Include "affordableAlternative" with a no-cost or low-cost option when possible; if US AQI is above 150, safety beats sustainability in titles and details.
- Use 3 to 5 items covering morning, daytime activity, home, and evening when relevant.
- safetyNotes must remind users that this is general guidance and they should follow local official alerts.

Environmental and profile context:
${contextBlock}`,
      prompt:
        'Generate today’s daily rhythm as structured JSON. Personalize commute and outdoor timing to the profile while staying within the safety rules.',
      maxOutputTokens: 900,
    })

    const safe = applyRoutineSafetyRules(dailyRoutineSchema.parse(output), context)
    return NextResponse.json(
      dailyRoutineResponseSchema.parse({
        ...safe,
        source: 'gemini' as const,
      }),
    )
  } catch {
    return NextResponse.json(ruleFallback())
  }
}