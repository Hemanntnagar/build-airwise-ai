import { generateText, Output } from 'ai'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { screenUserMessage } from '@/lib/assistant/injection'
import { sanitizeAssistantModelAnswer } from '@/lib/assistant/output'
import { buildAssistantSystemPrompt } from '@/lib/assistant/prompt'
import { assistantRequestSchema } from '@/lib/assistant/schemas'
import { createAssistantFallback } from '@/lib/assistant-fallback'
import { getAqiStatus } from '@/lib/aqi'
import { createAirWiseRateLimiter, getRequestClientIp } from '@/lib/api/rate-limit'

const rateLimiter = createAirWiseRateLimiter('airwise:assistant', 10, '1 m')

const answerSchema = z.object({ answer: z.string().min(1).max(900) })

export async function POST(request: NextRequest) {
  if (!rateLimiter) {
    return NextResponse.json({ error: 'Assistant is temporarily unavailable' }, { status: 503 })
  }
  const clientIp = getRequestClientIp(request)
  if (!clientIp)
    return NextResponse.json({ error: 'Unable to verify request source' }, { status: 400 })
  try {
    const { success } = await rateLimiter.limit(clientIp)
    if (!success)
      return NextResponse.json({ error: 'Too many requests. Try again shortly.' }, { status: 429 })
  } catch {
    return NextResponse.json({ error: 'Assistant is temporarily unavailable' }, { status: 503 })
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
  const parsed = assistantRequestSchema.safeParse(body)
  if (!parsed.success)
    return NextResponse.json({ error: 'Invalid question or air quality context' }, { status: 400 })

  const data = parsed.data
  const screened = screenUserMessage(data.message)
  if (screened.blocked) {
    const status = getAqiStatus(data.aqi)
    return NextResponse.json({
      answer: sanitizeAssistantModelAnswer(
        createAssistantFallback({
          language: data.language,
          city: data.city,
          aqi: data.aqi,
          statusLabel: status.label,
        }),
        data.aqi,
      ),
      grounded: true,
      blockedInjection: true,
    })
  }

  const system = buildAssistantSystemPrompt({
    city: data.city,
    region: data.region,
    aqi: data.aqi,
    pm25: data.pm25,
    pm10: data.pm10 ?? null,
    temperature: data.temperature ?? null,
    humidity: data.humidity ?? null,
    windSpeed: data.windSpeed ?? null,
    isDemo: data.isDemo,
    language: data.language,
    profile: {
      sensitivity: data.sensitivity,
      householdFocus: data.householdFocus ?? [],
      hasIndoorPurifier: data.hasIndoorPurifier ?? false,
    },
  })

  try {
    const { output } = await generateText({
      model: 'google/gemini-2.5-flash',
      output: Output.object({ schema: answerSchema }),
      system,
      prompt: screened.cleaned,
      maxOutputTokens: 220,
    })
    const answer = sanitizeAssistantModelAnswer(output.answer, data.aqi)
    return NextResponse.json({ answer, grounded: true })
  } catch {
    return NextResponse.json({ error: 'Assistant is temporarily unavailable' }, { status: 503 })
  }
}