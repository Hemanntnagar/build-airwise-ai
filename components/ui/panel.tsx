import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

type PanelProps = {
  id?: string
  className?: string
  eyebrow?: string
  title: string
  subtitle?: string
  action?: ReactNode
  children: ReactNode
}

export function Panel({ id, className, eyebrow, title, subtitle, action, children }: PanelProps) {
  return (
    <article id={id} className={cn('panel', className)}>
      <div className="panel-heading">
        <div>
          {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
          <h2>{title}</h2>
        </div>
        {action}
      </div>
      {subtitle ? <p className="panel-subtitle">{subtitle}</p> : null}
      {children}
    </article>
  )
}
