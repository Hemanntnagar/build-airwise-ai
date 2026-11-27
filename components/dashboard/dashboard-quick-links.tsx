'use client'

import { ArrowRight } from 'lucide-react'
import { DASHBOARD_VIEWS, type NavLabel } from '@/lib/navigation'

const OVERVIEW_LINKS = DASHBOARD_VIEWS.filter((item) => item.view !== 'overview')

type DashboardQuickLinksProps = {
  onNavigate: (label: NavLabel) => void
}

export function DashboardQuickLinks({ onNavigate }: DashboardQuickLinksProps) {
  return (
    <section className="dashboard-quick-links" aria-labelledby="quick-links-heading">
      <header className="spread-header">
        <h2 id="quick-links-heading">Jump to a workspace</h2>
        <p>Each tool opens in its own view — pick what you need for the moment.</p>
      </header>
      <ul className="quick-links-grid">
        {OVERVIEW_LINKS.map((item) => (
          <li key={item.view}>
            <button type="button" className="quick-link-card" onClick={() => onNavigate(item.label)}>
              <span className="quick-link-title">{item.label}</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}