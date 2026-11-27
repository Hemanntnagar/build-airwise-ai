'use client'

import {
  Bot,
  CarFront,
  Check,
  ChevronDown,
  CircleHelp,
  Cloud,
  Compass,
  House,
  Leaf,
  ShieldCheck,
  Wind,
  type LucideIcon,
} from 'lucide-react'
import { NAV_ITEMS, type NavLabel } from '@/lib/navigation'
import { scrollToSection } from '@/lib/scroll'
import { useSession } from '@/providers/session-provider'

const NAV_ICONS: Record<NavLabel, LucideIcon> = {
  Overview: Compass,
  'My Daily Plan': Check,
  'Indoor Air': House,
  'Green Commute': CarFront,
  'Family Protection': ShieldCheck,
  'Impact Simulator': Leaf,
  Community: Cloud,
  'AI Assistant': Bot,
  Settings: CircleHelp,
}

type SidebarNavProps = {
  activeNav: string
  onNavigate: (label: string) => void
}

export function SidebarNav({ activeNav, onNavigate }: SidebarNavProps) {
  return (
    <nav aria-label="Main navigation" className="side-nav">
      {NAV_ITEMS.map((item) => {
        const Icon = NAV_ICONS[item.label]
        const isActive = activeNav === item.label
        return (
          <button
            key={item.label}
            type="button"
            className={`nav-link ${isActive ? 'active' : ''}`}
            aria-current={isActive ? 'page' : undefined}
            onClick={() => {
              onNavigate(item.label)
              scrollToSection(item.sectionId)
            }}
          >
            <Icon size={17} aria-hidden="true" />
            <span>{item.label}</span>
            {item.badge ? <span className="nav-new">{item.badge}</span> : null}
          </button>
        )
      })}
    </nav>
  )
}

export function SidebarBrand() {
  return (
    <a className="brand" href="#overview" aria-label="AirWise AI home">
      <span className="brand-mark">
        <Wind size={21} />
      </span>
      <span>
        airwise<span className="brand-ai">.ai</span>
        <small>ENVIRONMENTAL INTELLIGENCE</small>
      </span>
    </a>
  )
}

export function SidebarFooter() {
  const { mode, profile, user, openOnboarding } = useSession()
  const initial = (profile.displayName || user?.displayName || 'Guest').slice(0, 1).toUpperCase()
  const title = profile.displayName || user?.displayName || 'Guest explorer'
  const subtitle = mode === 'authenticated' ? 'Signed in · Synced profile' : 'Guest mode · Local profile'

  return (
    <div className="side-bottom">
      <div className="side-tip">
        <span className="tip-icon">
          <Leaf size={16} />
        </span>
        <div>
          <b>Small shifts matter.</b>
          <p>One shared ride can make a difference.</p>
        </div>
      </div>
      <button className="profile-chip" type="button" onClick={openOnboarding}>
        <span className="profile-avatar">{initial}</span>
        <div>
          <b>{title}</b>
          <small>{subtitle}</small>
        </div>
        <ChevronDown size={15} />
      </button>
    </div>
  )
}

type SidebarProps = {
  activeNav: string
  onNavigate: (label: string) => void
}

export function Sidebar({ activeNav, onNavigate }: SidebarProps) {
  return (
    <aside className="sidebar">
      <SidebarBrand />
      <SidebarNav activeNav={activeNav} onNavigate={onNavigate} />
      <SidebarFooter />
    </aside>
  )
}