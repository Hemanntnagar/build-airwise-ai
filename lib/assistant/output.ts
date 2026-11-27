import { isSeverePollution } from '@/lib/calculations/aqi-thresholds'

const MEDICAL_CLAIM_PATTERN =
  /\b(cure|diagnos(e|is)|prescri(be|ption)|guarantee(?:d)?|completely safe|no risk|will prevent)\b/gi

const UNSAFE_OUTDOOR_EXERCISE =
  /\b(outdoor (strenuous |vigorous )?(workout|exercise|run|jog)|go (for a )?run outside)\b/i

const HTML_TAG_PATTERN = /<[^>]*>/g
const MARKDOWN_SCRIPT_LINK_PATTERN = /\[([^\]]*)\]\(\s*javascript:(?:[^()]+|\([^)]*\))*\s*\)/gi

export function sanitizeAssistantModelAnswer(text: string, aqi: number | null): string {
  let answer = text
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[\u202A-\u202E\u2066-\u2069\uFEFF]/g, '')
    .replace(HTML_TAG_PATTERN, '')
    .replace(MARKDOWN_SCRIPT_LINK_PATTERN, '$1')
    .trim()

  if (isSeverePollution(aqi) && UNSAFE_OUTDOOR_EXERCISE.test(answer)) {
    answer =
      'Air quality is unhealthy for strenuous outdoor exertion. Choose a lighter indoor option and follow local official alerts.'
  }
  answer = answer.replace(MEDICAL_CLAIM_PATTERN, 'general guidance')
  if (answer.length > 900) answer = `${answer.slice(0, 897)}…`
  return (
    answer ||
    'I could not prepare a safe answer right now. Check your local air-quality advisories.'
  )
}

/** Plain text safe for React text nodes (no HTML). */
export function sanitizeAssistantDisplayText(text: string): string {
  return text
    .replace(HTML_TAG_PATTERN, '')
    .replace(MARKDOWN_SCRIPT_LINK_PATTERN, '$1')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
}
