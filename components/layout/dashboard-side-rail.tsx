'use client'

import Link from 'next/link'
import { ChapterNav } from '@/components/layout/chapter-nav'
import type { NavLabel } from '@/lib/navigation'

type DashboardSideRailProps = {
  activeNav: string
  onNavigate: (label: NavLabel) => void
}

export function DashboardSideRail({ activeNav, onNavigate }: DashboardSideRailProps) {
  return (
    <aside className="dashboard-side-rail" aria-label="Dashboard navigation">
      <p className="side-rail-kicker">Workspace</p>
      <ChapterNav activeNav={activeNav} onNavigate={onNavigate} variant="vertical" />
      <div className="side-rail-meta">
        <Link href="/">Home</Link>
        <Link href="/about">About</Link>
        <Link href="/privacy">Privacy</Link>
      </div>
    </aside>
  )
}