'use client'

import { useCallback, useEffect, useState } from 'react'
import { Check, Leaf, Users } from 'lucide-react'
import { Panel } from '@/components/ui/panel'
import { COMMUNITY_CHALLENGES } from '@/lib/community/challenges'
import { communityDayKey } from '@/lib/community/day-key'
import {
  getOrCreateAnonymousParticipantId,
  getPersonalCompletionsForDay,
  recordPersonalSustainabilityAction,
  removePersonalSustainabilityAction,
} from '@/lib/community/personal-tracking'

type CommunityTotals = Record<string, number> | null

export function CommunityActions() {
  const dayKey = communityDayKey()
  const [completedToday, setCompletedToday] = useState<string[]>(() =>
    getPersonalCompletionsForDay(dayKey),
  )
  const [communityTotals, setCommunityTotals] = useState<CommunityTotals>(null)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const refreshLocal = useCallback(() => {
    setCompletedToday(getPersonalCompletionsForDay(dayKey))
  }, [dayKey])

  useEffect(() => {
    void (async () => {
      try {
        const response = await fetch('/api/community/challenges')
        if (!response.ok) return
        const payload = (await response.json()) as { totals: CommunityTotals }
        setCommunityTotals(payload.totals)
      } catch {
        /* guest/offline: personal tracking still works */
      }
    })()
  }, [dayKey])

  async function toggleChallenge(challengeId: string) {
    const completed = completedToday.includes(challengeId)
    if (completed) {
      removePersonalSustainabilityAction(challengeId, dayKey)
      refreshLocal()
      setNotice(null)
      return
    }

    const personal = recordPersonalSustainabilityAction(challengeId)
    if (personal.duplicate) {
      setNotice('You already logged this action today on this device.')
      refreshLocal()
      return
    }

    setBusyId(challengeId)
    try {
      const participantToken = getOrCreateAnonymousParticipantId()
      const response = await fetch('/api/community/challenges', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challengeId, participantToken }),
      })
      if (response.ok) {
        const result = (await response.json()) as {
          duplicate?: boolean
          totals: CommunityTotals
        }
        if (result.duplicate) {
          setNotice('This action was already counted for the community today.')
        }
        setCommunityTotals(result.totals)
      }
    } catch {
      /* personal log already saved locally */
    } finally {
      refreshLocal()
      setBusyId(null)
    }
  }

  return (
    <Panel
      id="community"
      className="community-panel"
      eyebrow="SMALL STEPS, SHARED"
      title="Community actions"
      subtitle="Log personal sustainability steps. Community totals are anonymous — no profile or location is shared."
      action={
        <span className="quiet-tag">
          <Leaf size={13} /> {completedToday.length}/{COMMUNITY_CHALLENGES.length} today
        </span>
      }
    >
      <div className="challenge-list">
        {COMMUNITY_CHALLENGES.map((challenge) => {
          const completed = completedToday.includes(challenge.id)
          const communityCount =
            communityTotals && communityTotals[challenge.id] != null
              ? communityTotals[challenge.id]
              : null
          return (
            <div className={`challenge-row ${completed ? 'is-complete' : ''}`} key={challenge.id}>
              <div>
                <b>{challenge.title}</b>
                <p>{challenge.detail}</p>
                {communityCount !== null ? (
                  <p className="challenge-community-count">
                    {communityCount} anonymous {communityCount === 1 ? 'person' : 'people'} today
                  </p>
                ) : null}
              </div>
              <button
                className="challenge-toggle"
                type="button"
                aria-pressed={completed}
                disabled={busyId === challenge.id}
                onClick={() => void toggleChallenge(challenge.id)}
              >
                {completed ? (
                  <>
                    <Check size={14} /> Done
                  </>
                ) : (
                  'Mark done'
                )}
              </button>
            </div>
          )
        })}
      </div>
      {notice ? <p className="community-notice">{notice}</p> : null}
      <div className="community-privacy">
        <Users size={16} />
        <span>
          Your device stores personal completions locally. Only a hashed anonymous token is sent for
          community counts; duplicate submissions per day are blocked.
        </span>
      </div>
    </Panel>
  )
}
