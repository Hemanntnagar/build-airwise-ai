'use client'

import Link from 'next/link'
import { ChevronDown, LogIn, LogOut, Menu, Moon, Sun, Wind } from 'lucide-react'
import { DemoBadge } from '@/components/ui/demo-badge'
import { ChapterNav } from '@/components/layout/chapter-nav'
import { useTheme } from '@/hooks/use-theme'
import type { AssistantLanguage } from '@/lib/types'
import type { NavLabel } from '@/lib/navigation'
import { useSession } from '@/providers/session-provider'

type SiteMastheadProps = {
  activeNav: string
  language: AssistantLanguage
  isDemo: boolean
  layout?: 'default' | 'dashboard'
  onLanguageChange: (language: AssistantLanguage) => void
  onNavigate: (label: NavLabel) => void
  onOpenNav: () => void
}

export function SiteMasthead({
  activeNav,
  language,
  isDemo,
  layout = 'default',
  onLanguageChange,
  onNavigate,
  onOpenNav,
}: SiteMastheadProps) {
  const onDashboard = layout === 'dashboard'
  const { theme, toggleTheme } = useTheme()
  const darkMode = theme === 'dark'
  const { mode, profile, firebaseEnabled, authBusy, signIn, signOut, openOnboarding } =
    useSession()
  const avatarInitial = (profile.displayName || 'G').slice(0, 1).toUpperCase()
  const displayName = profile.displayName || 'Guest explorer'

  return (
    <header className={`site-masthead ${onDashboard ? 'site-masthead--dashboard' : ''}`.trim()}>
      <div className="masthead-row">
        <button
          className="mobile-menu masthead-menu"
          type="button"
          onClick={onOpenNav}
          aria-label="Open navigation"
        >
          <Menu size={20} />
        </button>
        <Link className="masthead-brand" href="/">
          <Wind size={22} strokeWidth={1.6} aria-hidden="true" />
          <span>
            AirWise
            <em> field notes</em>
          </span>
        </Link>
        {onDashboard ? null : (
          <Link className="masthead-dashboard-link" href="/dashboard">
            Dashboard
          </Link>
        )}
        <p className="masthead-edition" aria-hidden="true">
          Environmental intelligence · {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
        </p>
        <div className="masthead-tools">
          {isDemo ? (
            <DemoBadge />
          ) : (
            <span className="masthead-mode">
              {mode === 'authenticated' ? 'Signed in' : 'Guest session'}
            </span>
          )}
          <label className="sr-only" htmlFor="assistant-language">
            Assistant response language
          </label>
          <select
            id="assistant-language"
            className="language-button masthead-language"
            value={language}
            onChange={(event) => onLanguageChange(event.target.value as AssistantLanguage)}
          >
            <option value="en">EN</option>
            <option value="hi">हिन्दी</option>
            <option value="hinglish">Hinglish</option>
          </select>
          {firebaseEnabled ? (
            <button
              className="auth-chip"
              type="button"
              disabled={authBusy}
              onClick={() => void (mode === 'authenticated' ? signOut() : signIn())}
            >
              {mode === 'authenticated' ? <LogOut size={14} /> : <LogIn size={14} />}
              {mode === 'authenticated' ? 'Sign out' : 'Sign in'}
            </button>
          ) : null}
          <button
            className="theme-toggle"
            type="button"
            aria-pressed={darkMode}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            onClick={toggleTheme}
          >
            {darkMode ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button
            className="masthead-profile"
            type="button"
            onClick={openOnboarding}
          >
            <span className="profile-avatar">{avatarInitial}</span>
            <span className="masthead-profile-text">
              <b>{displayName}</b>
              <small>{mode === 'authenticated' ? 'Synced profile' : 'Local profile'}</small>
            </span>
            <ChevronDown size={14} aria-hidden="true" />
          </button>
        </div>
      </div>
      <ChapterNav activeNav={activeNav} onNavigate={onNavigate} variant="horizontal" />
      {!onDashboard ? (
        <div className="masthead-track" aria-live="polite">
          <span>Edition</span>
          <b>{activeNav}</b>
          <div className="masthead-track-links">
            <Link className="masthead-home-link" href="/">
              Home
            </Link>
            <Link className="masthead-home-link" href="/about">
              About
            </Link>
            <Link className="masthead-home-link" href="/privacy">
              Privacy
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  )
}