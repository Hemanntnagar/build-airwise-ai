import type { LucideIcon } from 'lucide-react'

type MetricCardProps = {
  label: string
  value: string
  unit?: string
  note: string
  icon: LucideIcon
  tone?: string
}

export function MetricCard({ label, value, unit, note, icon: Icon, tone }: MetricCardProps) {
  return (
    <article className="metric-card">
      <div className="metric-top">
        <span>{label}</span>
        <span className={`metric-icon ${tone ?? ''}`}>
          <Icon size={17} aria-hidden="true" />
        </span>
      </div>
      <div className="metric-value">
        {value}
        {unit ? <small>{unit}</small> : null}
      </div>
      <p>{note}</p>
    </article>
  )
}
