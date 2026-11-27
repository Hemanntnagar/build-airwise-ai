'use client'

import { RefreshCw } from 'lucide-react'
import { DailyTimeline } from '@/components/editorial/daily-timeline'
import { Panel } from '@/components/ui/panel'
import { Notice } from '@/components/ui/notice'
import type { DailyRoutineItem } from '@/lib/routine/schemas'
import type { HourlyForecastPoint } from '@/lib/types'

type DailyPlanProps = {
  summary: string
  items: DailyRoutineItem[]
  hourly: HourlyForecastPoint[]
  source: 'gemini' | 'rules'
  loading: boolean
  error: string
  onRefresh: () => void
}

export function DailyPlan({
  summary,
  items,
  hourly,
  source,
  loading,
  error,
  onRefresh,
}: DailyPlanProps) {
  return (
    <Panel
      id="daily-plan"
      className="plan-panel editorial-panel"
      eyebrow="HOUR BY HOUR"
      title="Your daily timeline"
      subtitle={summary}
      action={
        <span className="quiet-tag">
          {source === 'gemini' ? 'Personalized brief' : 'Rule-based brief'}
        </span>
      }
    >
      {error ? <Notice>{error}</Notice> : null}
      <DailyTimeline items={items} hourly={hourly} loading={loading} />
      <button className="text-action" type="button" onClick={onRefresh} disabled={loading}>
        Refresh plan <RefreshCw size={14} />
      </button>
      <div className="plan-disclaimer">General environmental guidance · Not medical advice</div>
    </Panel>
  )
}