import { Activity, House, Sparkles, Sunrise, type LucideIcon } from 'lucide-react'
import { Panel } from '@/components/ui/panel'
import type { Recommendation } from '@/lib/types'

const ICONS: LucideIcon[] = [Sunrise, Activity, House]

export function DailyPlan({ recommendations }: { recommendations: Recommendation[] }) {
  return (
    <Panel
      id="daily-plan"
      className="plan-panel"
      eyebrow="A PLAN THAT FITS TODAY"
      title="Your daily rhythm"
      subtitle="Small adjustments, based on your local air."
      action={
        <span className="personalized-tag">
          <Sparkles size={13} /> Practical tips
        </span>
      }
    >
      <div className="recommendation-list">
        {recommendations.slice(0, 3).map((item, index) => {
          const Icon = ICONS[index] ?? Sunrise
          return (
            <div className="recommendation" key={item.time}>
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
              </div>
            </div>
          )
        })}
      </div>
      <div className="plan-disclaimer">General environmental guidance · Not medical advice</div>
    </Panel>
  )
}
