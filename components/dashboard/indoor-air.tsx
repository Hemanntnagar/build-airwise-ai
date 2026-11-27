'use client'

import { useMemo } from 'react'
import { ArrowDownRight, Check, House } from 'lucide-react'
import { Panel } from '@/components/ui/panel'
import { createIndoorAirGuidance } from '@/lib/indoor-air-guidance'
import type { LifestyleProfile } from '@/lib/profile/schemas'
import type { AirReading } from '@/lib/types'

type IndoorAirProps = {
  reading: AirReading
  profile: Pick<LifestyleProfile, 'hasIndoorPurifier'>
  onExplore: () => void
}

export function IndoorAir({ reading, profile, onExplore }: IndoorAirProps) {
  const guidance = useMemo(
    () =>
      createIndoorAirGuidance({
        aqi: reading.aqi,
        pm25: reading.pm25,
        humidity: reading.humidity,
        hasIndoorPurifier: profile.hasIndoorPurifier,
      }),
    [reading.aqi, reading.pm25, reading.humidity, profile.hasIndoorPurifier],
  )

  return (
    <Panel
      id="indoor-air"
      className="indoor-panel"
      eyebrow="AT HOME"
      title="Indoor air assistant"
      action={
        <span className="quiet-tag">
          <House size={13} /> Rule-based tips
        </span>
      }
    >
      <div className="indoor-intro">
        <span className="indoor-art">
          <House size={23} />
          <span />
        </span>
        <p>
          Indoor air isn&apos;t measured here. Guidance adapts to today&apos;s outdoor reading and
          your profile — ventilation advice:{' '}
          <b>{guidance.ventilation.replaceAll('_', ' ')}</b>.
        </p>
      </div>
      <ul className="check-list">
        {guidance.tips.map((tip) => (
          <li key={tip.title}>
            <Check size={15} />
            <span>
              <b>{tip.title}</b> {tip.detail}
              <small className="indoor-tip-meta">
                Why: {tip.explanation} · {tip.cost}
              </small>
            </span>
          </li>
        ))}
      </ul>
      <p className="indoor-safety-note" role="note">
        {guidance.safetyNote}
      </p>
      <button className="text-action" type="button" onClick={onExplore}>
        Explore indoor air tips <ArrowDownRight size={15} />
      </button>
    </Panel>
  )
}