'use client'

import { useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import { Panel } from '@/components/ui/panel'
import { createFamilyGuidance } from '@/lib/guidance'
import type { AqiStatus } from '@/lib/types'

const FAMILY_OPTIONS = ['Children', 'Older adults', 'Outdoor workers', 'Extra caution']

type FamilyProtectionProps = {
  aqi: number | null
  status: AqiStatus
}

export function FamilyProtection({ aqi, status }: FamilyProtectionProps) {
  const [familyFocus, setFamilyFocus] = useState<string[]>([])
  const [outdoorMinutes, setOutdoorMinutes] = useState(45)
  const guidance = createFamilyGuidance(aqi)

  return (
    <Panel
      id="family-protection"
      className="family-panel"
      eyebrow="HOUSEHOLD CARE"
      title="Family protection"
      subtitle="Choose optional planning priorities. Nothing is saved in guest mode."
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
                setFamilyFocus((current) =>
                  current.includes(item)
                    ? current.filter((value) => value !== item)
                    : [...current, item],
                )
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
        </div>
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
        onChange={(event) => setOutdoorMinutes(Number(event.target.value))}
      />
      <p className="family-disclaimer">
        Duration is a planning input only, not a dose or health-risk estimate. Follow local alerts
        and professional advice.
      </p>
    </Panel>
  )
}
