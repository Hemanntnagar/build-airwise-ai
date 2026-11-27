import { DEMO_DATA_LABEL } from '@/data/demo-air-quality'

type DemoBadgeProps = {
  label?: string
}

export function DemoBadge({ label = DEMO_DATA_LABEL }: DemoBadgeProps) {
  return (
    <span className="demo-label" data-demo="true" title="Sample values, not a live reading">
      <span className="demo-dot" />
      {label}
    </span>
  )
}
