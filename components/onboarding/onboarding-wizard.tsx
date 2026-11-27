'use client'

import { useState } from 'react'
import { ArrowRight, Leaf, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  ACTIVITY_LEVELS,
  HOUSEHOLD_FOCUS_OPTIONS,
  SENSITIVITY_LEVELS,
  type LifestyleProfile,
} from '@/lib/profile/schemas'
import { TRANSPORT_MODE_LABELS, TRANSPORT_MODES } from '@/lib/emissions'
import { useSession } from '@/providers/session-provider'

type Step = 'welcome' | 'sensitivity' | 'routine' | 'finish'

const STEP_ORDER: Step[] = ['welcome', 'sensitivity', 'routine', 'finish']

export function OnboardingWizard() {
  const { onboardingOpen, firebaseEnabled, authBusy, signIn, completeOnboarding } = useSession()
  const [step, setStep] = useState<Step>('welcome')
  const [draft, setDraft] = useState<Partial<LifestyleProfile>>({
    sensitivity: 'none',
    activityLevel: 'moderate',
    commuteMode: 'transit',
    householdFocus: [],
    outdoorMinutesTypical: 45,
    hasIndoorPurifier: false,
    displayName: '',
  })

  if (!onboardingOpen) return null

  const stepIndex = STEP_ORDER.indexOf(step)

  function patchDraft(patch: Partial<LifestyleProfile>) {
    setDraft((current) => ({ ...current, ...patch }))
  }

  function nextStep() {
    const next = STEP_ORDER[stepIndex + 1]
    if (next) setStep(next)
  }

  function toggleFocus(option: (typeof HOUSEHOLD_FOCUS_OPTIONS)[number]) {
    const current = draft.householdFocus ?? []
    patchDraft({
      householdFocus: current.includes(option)
        ? current.filter((item) => item !== option)
        : [...current, option],
    })
  }

  return (
    <div
      className="onboarding-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
    >
      <input id="onboarding-step" type="hidden" value={step} readOnly aria-hidden="true" />
      <div className="onboarding-card" data-step={step}>
        {step === 'welcome' ? (
          <>
            <p className="eyebrow">WELCOME TO AIRWISE</p>
            <h2 id="onboarding-title">Shape your daily rhythm</h2>
            <p>
              Tell us a little about how you live and move. We&apos;ll tailor practical air-quality
              tips using your local conditions — or keep exploring as a guest.
            </p>
            {firebaseEnabled ? (
              <Button type="button" disabled={authBusy} onClick={() => void signIn()}>
                <ShieldCheck data-icon="inline-start" /> Sign in with Google (optional)
              </Button>
            ) : null}
            <Button type="button" variant="outline" onClick={nextStep}>
              Continue as guest <ArrowRight data-icon="inline-end" />
            </Button>
          </>
        ) : null}

        {step === 'sensitivity' ? (
          <>
            <p className="eyebrow">STEP 2 OF 4</p>
            <h2 id="onboarding-title">Sensitivity & household</h2>
            <label className="onboarding-field">
              <span>How sensitive are you to poor air days?</span>
              <select
                value={draft.sensitivity}
                onChange={(event) =>
                  patchDraft({ sensitivity: event.target.value as LifestyleProfile['sensitivity'] })
                }
              >
                {SENSITIVITY_LEVELS.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </label>
            <fieldset className="onboarding-chip-group">
              <legend>Who should we consider?</legend>
              {HOUSEHOLD_FOCUS_OPTIONS.map((option) => (
                <label key={option}>
                  <input
                    type="checkbox"
                    checked={(draft.householdFocus ?? []).includes(option)}
                    onChange={() => toggleFocus(option)}
                  />
                  <span>{option}</span>
                </label>
              ))}
            </fieldset>
            <Button type="button" onClick={nextStep}>
              Next <ArrowRight data-icon="inline-end" />
            </Button>
          </>
        ) : null}

        {step === 'routine' ? (
          <>
            <p className="eyebrow">STEP 3 OF 4</p>
            <h2 id="onboarding-title">Your usual day</h2>
            <label className="onboarding-field">
              <span>Typical activity level</span>
              <select
                value={draft.activityLevel}
                onChange={(event) =>
                  patchDraft({
                    activityLevel: event.target.value as LifestyleProfile['activityLevel'],
                  })
                }
              >
                {ACTIVITY_LEVELS.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </label>
            <label className="onboarding-field">
              <span>Main commute style</span>
              <select
                value={draft.commuteMode}
                onChange={(event) =>
                  patchDraft({ commuteMode: event.target.value as LifestyleProfile['commuteMode'] })
                }
              >
                {TRANSPORT_MODES.map((mode) => (
                  <option key={mode} value={mode}>
                    {TRANSPORT_MODE_LABELS[mode]}
                  </option>
                ))}
              </select>
            </label>
            <label className="onboarding-field">
              <span>Typical outdoor time: {draft.outdoorMinutesTypical} min</span>
              <input
                type="range"
                min={0}
                max={180}
                step={15}
                value={draft.outdoorMinutesTypical}
                onChange={(event) =>
                  patchDraft({ outdoorMinutesTypical: Number(event.target.value) })
                }
              />
            </label>
            <label className="onboarding-checkbox">
              <input
                type="checkbox"
                checked={draft.hasIndoorPurifier ?? false}
                onChange={(event) => patchDraft({ hasIndoorPurifier: event.target.checked })}
              />
              <span>I use an indoor air purifier</span>
            </label>
            <Button type="button" onClick={nextStep}>
              Next <ArrowRight data-icon="inline-end" />
            </Button>
          </>
        ) : null}

        {step === 'finish' ? (
          <>
            <p className="eyebrow">STEP 4 OF 4</p>
            <h2 id="onboarding-title">Almost done</h2>
            <label className="onboarding-field">
              <span>What should we call you?</span>
              <input
                type="text"
                maxLength={40}
                placeholder="Explorer"
                value={draft.displayName ?? ''}
                onChange={(event) => patchDraft({ displayName: event.target.value })}
              />
            </label>
            <p className="onboarding-note">
              <Leaf size={16} /> Your profile stays on this device in guest mode. Sign in to sync
              when Firebase is configured.
            </p>
            <Button
              type="button"
              onClick={() =>
                completeOnboarding({
                  ...draft,
                  displayName: draft.displayName?.trim() || 'Explorer',
                })
              }
            >
              Start my personalized plan
            </Button>
          </>
        ) : null}
      </div>
    </div>
  )
}
