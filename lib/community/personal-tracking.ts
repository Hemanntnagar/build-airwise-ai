import { communityDayKey } from '@/lib/community/day-key'
import { z } from 'zod'

const ANONYMOUS_ID_KEY = 'airwise:anonymous-participant'
const PERSONAL_LOG_KEY = 'airwise:sustainability-actions'

const entrySchema = z.object({
  challengeId: z.string().min(1).max(64),
  dayKey: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  recordedAt: z.string().datetime(),
})

const logSchema = z.object({
  entries: z.array(entrySchema).max(500),
})

function canUseStorage(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
}

function randomToken(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return `anon-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export function getOrCreateAnonymousParticipantId(): string {
  if (!canUseStorage()) return randomToken()
  try {
    const existing = window.localStorage.getItem(ANONYMOUS_ID_KEY)
    if (existing && existing.length >= 16) return existing
    const next = randomToken()
    window.localStorage.setItem(ANONYMOUS_ID_KEY, next)
    return next
  } catch {
    return randomToken()
  }
}

function loadLog(): z.infer<typeof logSchema> {
  if (!canUseStorage()) return { entries: [] }
  try {
    const raw = window.localStorage.getItem(PERSONAL_LOG_KEY)
    if (!raw) return { entries: [] }
    return logSchema.parse(JSON.parse(raw))
  } catch {
    return { entries: [] }
  }
}

function saveLog(log: z.infer<typeof logSchema>): void {
  if (!canUseStorage()) return
  window.localStorage.setItem(PERSONAL_LOG_KEY, JSON.stringify(log))
}

export function getPersonalCompletionsForDay(dayKey = communityDayKey()): string[] {
  const log = loadLog()
  return log.entries.filter((e) => e.dayKey === dayKey).map((e) => e.challengeId)
}

export function recordPersonalSustainabilityAction(challengeId: string): {
  accepted: boolean
  duplicate: boolean
  dayKey: string
} {
  const dayKey = communityDayKey()
  const log = loadLog()
  const duplicate = log.entries.some((e) => e.challengeId === challengeId && e.dayKey === dayKey)
  if (duplicate) return { accepted: false, duplicate: true, dayKey }
  log.entries.push({
    challengeId,
    dayKey,
    recordedAt: new Date().toISOString(),
  })
  saveLog(log)
  return { accepted: true, duplicate: false, dayKey }
}

export function removePersonalSustainabilityAction(challengeId: string, dayKey = communityDayKey()): void {
  const log = loadLog()
  log.entries = log.entries.filter(
    (e) => !(e.challengeId === challengeId && e.dayKey === dayKey),
  )
  saveLog(log)
}

export function clearPersonalSustainabilityLog(): void {
  if (!canUseStorage()) return
  window.localStorage.removeItem(PERSONAL_LOG_KEY)
}

export function clearAnonymousParticipantId(): void {
  if (!canUseStorage()) return
  window.localStorage.removeItem(ANONYMOUS_ID_KEY)
}