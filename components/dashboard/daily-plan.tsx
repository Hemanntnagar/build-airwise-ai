'use client'

import {
  Activity,
  House,
  Moon,
  RefreshCw,
  Sparkles,
  Sunrise,
  Wind,
  type LucideIcon,
} from 'lucide-react'
import { Panel } from '@/components/ui/panel'
import { Notice } from '@/components/ui/notice'
import type { DailyRoutineItem } from '@/lib/routine/schemas'

const ICONS: Record<DailyRoutineItem['icon'], LucideIcon> = {
  sunrise: Sunrise,
  activity: Activity,
  house: House,
  moon: Moon,
  wind: Wind,
}

type DailyPlanProps = {
  summary: string
  items: DailyRoutineItem[]
  source: 'gemini' | 'rules'
  loading: boolean
  error: string
  onRefresh: () => void
}

export function DailyPlan({ summary, items, source, loading, error, onRefresh }: DailyPlanProps) {
  return (
    <Panel
      id="daily-plan"
      className="plan-panel"
      eyebrow="A PLAN THAT FITS TODAY"
      title="Your daily rhythm"
      subtitle={summary}
      action={
        <span className="personalized-tag">
          <Sparkles size={13} /> {source === 'gemini' ? 'Gemini personalized' : 'Rule-based plan'}
        </span>
      }
    >
      {error ? <Notice>{error}</Notice> : null}
      <div className="recommendation-list">
        {items.slice(0, 4).map((item, index) => {
          const Icon = ICONS[item.icon] ?? Sunrise
          return (
            <div className="recommendation" key={`${item.time}-${index}`}>
              <div className={`recommendation-icon rec-${index}`}>
                <Icon size={17} />
              </div>
              <div className="recommendation-body">
                <div className="recommendation-time">
                  {item.time}
                  <span className={`priority priority-${item.priority.toLowerCase()}`}>
                    {item.priority} priority
                  </span>
                </div>
                <b>{item.title}</b>
                <p>{item.detail}</p>
                <p className="recommendation-affordable">
                  <b>Affordable option:</b> {item.affordableAlternative}
                </p>
                <p className="recommendation-explanation">
                  <b>Why:</b> {item.explanation}
                </p>
              </div>
            </div>
          )
        })}
        {loading ? (
          <p className="plan-loading" role="status">
            Refreshing your plan…
          </p>
        ) : null}
      </div>
      <button className="text-action" type="button" onClick={onRefresh} disabled={loading}>
        Refresh plan <RefreshCw size={14} />
      </button>
      <div className="plan-disclaimer">General environmental guidance · Not medical advice</div>
    </Panel>
  )
}
