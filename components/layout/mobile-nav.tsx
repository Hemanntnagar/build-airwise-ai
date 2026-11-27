'use client'

import { useEffect } from 'react'
import { X } from 'lucide-react'
import { SidebarBrand, SidebarNav } from '@/components/layout/sidebar'

type MobileNavProps = {
  open: boolean
  activeNav: string
  onNavigate: (label: string) => void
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
        className="mobile-drawer"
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
        <SidebarBrand />
        <SidebarNav
          activeNav={activeNav}
          onNavigate={(label) => {
            onNavigate(label)
            onClose()
          }}
        />
      </aside>
    </div>
  )
}
