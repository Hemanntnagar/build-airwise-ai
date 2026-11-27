'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { X, Wind } from 'lucide-react'
import { ChapterNav } from '@/components/layout/chapter-nav'
import type { NavLabel } from '@/lib/navigation'

type MobileNavProps = {
  open: boolean
  activeNav: string
  onNavigate: (label: NavLabel) => void
  onClose: () => void
}

export function MobileNav({ open, activeNav, onNavigate, onClose }: MobileNavProps) {
  useEffect(() => {
    if (!open) return
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="mobile-overlay" onClick={onClose}>
      <aside
        className="mobile-drawer editorial-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          className="drawer-close"
          type="button"
          onClick={onClose}
          aria-label="Close navigation"
        >
          <X size={20} />
        </button>
        <Link className="masthead-brand drawer-brand" href="/dashboard" onClick={onClose}>
          <Wind size={22} strokeWidth={1.6} aria-hidden="true" />
          <span>
            AirWise
            <em> field notes</em>
          </span>
        </Link>
        <ChapterNav
          activeNav={activeNav}
          onNavigate={(label) => {
            onNavigate(label)
            onClose()
          }}
          variant="vertical"
        />
      </aside>
    </div>
  )
}