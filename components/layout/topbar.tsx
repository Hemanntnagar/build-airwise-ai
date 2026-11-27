'use client'

import { LogIn, LogOut, Menu, Moon, Sun } from 'lucide-react'
import { DemoBadge } from '@/components/ui/demo-badge'
import { useTheme } from '@/hooks/use-theme'
import type { AssistantLanguage } from '@/lib/types'
import { useSession } from '@/providers/session-provider'

type TopbarProps = {
  activeNav: string
  language: AssistantLanguage
  isDemo: boolean
  onLanguageChange: (language: AssistantLanguage) => void
  onOpenNav: () => void
}

export function Topbar({ activeNav, language, isDemo, onLanguageChange, onOpenNav }: TopbarProps) {
  const { theme, toggleTheme } = useTheme()
  const darkMode = theme === 'dark'
  const { mode, profile, firebaseEnabled, authBusy, signIn, signOut, openOnboarding } =
    useSession()
  const avatarInitial = (profile.displayName || 'G').slice(0, 1).toUpperCase()

  return (
    <header className="topbar">
      <button
        className="mobile-menu"
        type="button"
        onClick={onOpenNav}
        aria-label="Open navigation"
      >
        <Menu size={20} />
      </button>
      <div className="breadcrumb">
        Workspace <span>/</span> <b>{activeNav}</b>
      </div>
      <div className="top-actions">
        {isDemo ? (
          <DemoBadge />
        ) : (
          <span className="demo-label">
            <span className="demo-dot" /> {mode === 'authenticated' ? 'SIGNED IN' : 'GUEST MODE'}
          </span>
        )}
        <span className="top-divider" />
        <label className="sr-only" htmlFor="assistant-language">
          Assistant response language
        </label>
        <select
          id="assistant-language"
          className="language-button"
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
          className="avatar-button"
          type="button"
          aria-label="Open profile"
          onClick={openOnboarding}
        >
          {avatarInitial}
        </button>
      </div>
    </header>
  )
}