'use client'

import { useState } from 'react'
import { Check, Leaf, Users } from 'lucide-react'
import { Panel } from '@/components/ui/panel'
import { DEMO_COMMUNITY_CHALLENGES, DEMO_COMMUNITY_NOTICE } from '@/data/demo-air-quality'

export function CommunityActions() {
  const [completedChallenges, setCompletedChallenges] = useState<string[]>([])

  return (
    <Panel
      id="community"
      className="community-panel"
      eyebrow="SMALL STEPS, SHARED"
      title="Community actions"
      subtitle="Mark actions you take. This guest demo keeps them in memory only."
      action={
        <span className="quiet-tag">
          <Leaf size={13} /> {completedChallenges.length}/{DEMO_COMMUNITY_CHALLENGES.length} this
          session
        </span>
      }
    >
      <div className="challenge-list">
        {DEMO_COMMUNITY_CHALLENGES.map((challenge) => {
          const completed = completedChallenges.includes(challenge.id)
          return (
            <div className={`challenge-row ${completed ? 'is-complete' : ''}`} key={challenge.id}>
              <div>
                <b>{challenge.title}</b>
                <p>{challenge.detail}</p>
              </div>
              <button
                className="challenge-toggle"
                type="button"
                aria-pressed={completed}
                onClick={() =>
                  setCompletedChallenges((current) =>
                    completed
                      ? current.filter((id) => id !== challenge.id)
                      : [...current, challenge.id],
                  )
                }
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
      <div className="community-privacy">
        <Users size={16} />
        <span>{DEMO_COMMUNITY_NOTICE}</span>
      </div>
    </Panel>
  )
}
