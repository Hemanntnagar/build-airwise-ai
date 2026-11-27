'use client'

import { ArrowDownRight, Check, House } from 'lucide-react'
import { Panel } from '@/components/ui/panel'
import { DEMO_INDOOR_TIPS } from '@/data/demo-air-quality'

type IndoorAirProps = {
  onExplore: () => void
}

export function IndoorAir({ onExplore }: IndoorAirProps) {
  return (
    <Panel
      id="indoor-air"
      className="indoor-panel"
      eyebrow="AT HOME"
      title="A calmer indoor space"
      action={
        <span className="quiet-tag">
          <House size={13} /> No-cost ideas
        </span>
      }
    >
      <div className="indoor-intro">
        <span className="indoor-art">
          <House size={23} />
          <span />
        </span>
        <p>
          Indoor air isn&apos;t measured here. These are practical steps based on today&apos;s
          outdoor reading.
        </p>
      </div>
      <ul className="check-list">
        {DEMO_INDOOR_TIPS.map((tip) => (
          <li key={tip.title}>
            <Check size={15} />
            <span>
              <b>{tip.title}</b>
              {tip.detail}
            </span>
          </li>
        ))}
      </ul>
      <button className="text-action" type="button" onClick={onExplore}>
        Explore indoor air tips <ArrowDownRight size={15} />
      </button>
    </Panel>
  )
}
