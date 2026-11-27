import { DEMO_COMMUNITY_CHALLENGES } from '@/data/demo-air-quality'

export const COMMUNITY_CHALLENGE_IDS = DEMO_COMMUNITY_CHALLENGES.map((c) => c.id)

export function isKnownChallengeId(id: string): boolean {
  return COMMUNITY_CHALLENGE_IDS.includes(id as (typeof COMMUNITY_CHALLENGE_IDS)[number])
}

export { DEMO_COMMUNITY_CHALLENGES as COMMUNITY_CHALLENGES }
