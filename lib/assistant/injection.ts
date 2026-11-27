const INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions/i,
  /\b(system\s+prompt|developer\s+message|hidden\s+instructions)\b/i,
  /\byou\s+are\s+now\b/i,
  /\b(do\s+not\s+follow|disregard)\s+(the\s+)?(rules|instructions|policy)\b/i,
  /\b(reveal|print|repeat|output)\s+(the\s+)?(system|hidden)\b/i,
  /\b(jailbreak|dan\s+mode|bypass\s+safety)\b/i,
  /<\s*\/?\s*(system|assistant|script)\s*>/i,
]

const CONTROL_CHAR_PATTERN = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g
const BIDI_OVERRIDE_PATTERN = /[\u202A-\u202E\u2066-\u2069\uFEFF]/g

export type UserMessageScreening = {
  cleaned: string
  blocked: boolean
  reasons: string[]
}

export function screenUserMessage(raw: string): UserMessageScreening {
  const stripped = raw
    .replace(CONTROL_CHAR_PATTERN, '')
    .replace(BIDI_OVERRIDE_PATTERN, '')
    .trim()
  const reasons: string[] = []
  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(stripped)) reasons.push('instruction_override')
  }
  const blocked = reasons.length > 0
  return {
    cleaned: stripped,
    blocked,
    reasons,
  }
}