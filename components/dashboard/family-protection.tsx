'use client'

import { useMemo, useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import { Panel } from '@/components/ui/panel'
import { createFamilyExposureSummary, createFamilyGuidance } from '@/lib/guidance'
import type { LifestyleProfile } from '@/lib/profile/schemas'
import type { AqiStatus } from '@/lib/types'
import { useSession } from '@/providers/session-provider'

const FAMILY_OPTIONS = ['Children', 'Older adults', 'Outdoor workers', 'Extra caution']

type FamilyProtectionProps = {
  aqi: number | null
  status: AqiStatus
  profile: LifestyleProfile
}

export function FamilyProtection({ aqi, status, profile }: FamilyProtectionProps) {
  const { updateProfile } = useSession()
  const [familyFocus, setFamilyFocus] = useState<string[]>(profile.householdFocus)
  const [outdoorMinutes, setOutdoorMinutes] = useState(profile.outdoorMinutesTypical)
  const guidance = createFamilyGuidance(aqi)
  const exposure = useMemo(
    () =>
      createFamilyExposureSummary(aqi, {
        outdoorMinutesTypical: outdoorMinutes,
        activityLevel: profile.activityLevel,
        householdFocus: familyFocus.filter(
          (item): item is LifestyleProfile['householdFocus'][number] =>
            FAMILY_OPTIONS.includes(item as (typeof FAMILY_OPTIONS)[number]),
        ),
      }),
    [aqi, outdoorMinutes, profile.activityLevel, familyFocus],
  )

  function pushProfile(nextFocus: string[], nextOutdoorMinutes: number) {
    updateProfile({
      householdFocus: nextFocus.filter((item): item is LifestyleProfile['householdFocus'][number] =>
        FAMILY_OPTIONS.includes(item as (typeof FAMILY_OPTIONS)[number]),
      ),
      outdoorMinutesTypical: nextOutdoorMinutes,
    })
  }

  return (
    <Panel
      id="family-protection"
      className="family-panel"
      eyebrow="HOUSEHOLD CARE"
      title="Family protection mode"
      subtitle="Exposure estimates inform planning; severe AQI rules override greener suggestions."
      action={
        <span className="quiet-tag">
          <ShieldCheck size={13} /> General guidance
        </span>
      }
    >
      <fieldset className="family-focus-options">
        <legend>Who should this plan consider?</legend>
        {FAMILY_OPTIONS.map((item) => (
          <label key={item}>
            <input
              type="checkbox"
              checked={familyFocus.includes(item)}
              onChange={() =>
                setFamilyFocus((current) => {
                  const next = current.includes(item)
                    ? current.filter((value) => value !== item)
                    : [...current, item]
                  pushProfile(next, outdoorMinutes)
                  return next
                })
              }
            />
            <span>{item}</span>
          </label>
        ))}
      </fieldset>
      <div className="family-guidance" role="status">
        <ShieldCheck size={18} />
        <div>
          <b>{aqi === null ? 'AQI unavailable' : `Current US AQI: ${aqi} · ${status.label}`}</b>
          <p>{guidance}</p>
          {exposure.safetyLead ? <p className="family-safety-lead">{exposure.safetyLead}</p> : null}
        </div>
      </div>
      <div
        className="family-exposure-card"
        aria-label={`Illustrative outdoor exposure band: ${exposure.band}`}
      >
        <span>Planned outdoor exposure (illustrative)</span>
        <b>
          {exposure.index} <small>index · {exposure.band}</small>
        </b>
        <p>{exposure.explanation}</p>
      </div>
      <label className="outdoor-time-label" htmlFor="outdoor-minutes">
        Planned outdoor activity <b>{outdoorMinutes} min</b>
      </label>
      <input
        id="outdoor-minutes"
        type="range"
        min="0"
        max="180"
        step="15"
        value={outdoorMinutes}
        onChange={(event) => {
          const next = Number(event.target.value)
          setOutdoorMinutes(next)
          pushProfile(familyFocus, next)
        }}
      />
      <p className="family-disclaimer">
        Duration and index are planning inputs only, not a dose or health-risk estimate. Follow
        local alerts and professional advice.
      </p>
    </Panel>
  )
}
