import Link from 'next/link'
import { ArrowRight, Wind } from 'lucide-react'

type SiteChromeProps = {
  variant?: 'landing' | 'minimal'
}

export function MarketingHeader({ variant = 'landing' }: SiteChromeProps) {
  return (
    <header className="marketing-header">
      <div className="marketing-header-inner">
        <Link className="marketing-brand" href="/">
          <Wind size={22} strokeWidth={1.6} aria-hidden="true" />
          <span>
            AirWise <em>AI</em>
          </span>
        </Link>
        {variant === 'landing' ? (
          <nav className="marketing-nav" aria-label="Site">
            <Link href="/#features">Features</Link>
            <Link href="/#how-it-works">How it works</Link>
            <Link href="/about">About</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/dashboard" className="marketing-nav-cta">
              Open dashboard
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </nav>
        ) : (
          <nav className="marketing-nav marketing-nav-minimal" aria-label="Site">
            <Link href="/">Home</Link>
            <Link href="/about">About</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/dashboard" className="marketing-nav-cta">
              Dashboard
            </Link>
          </nav>
        )}
      </div>
    </header>
  )
}

export function MarketingFooter() {
  return (
    <footer className="marketing-footer">
      <div className="marketing-footer-grid">
        <div className="marketing-footer-brand">
          <Wind size={20} aria-hidden="true" />
          <div>
            <b>AirWise AI</b>
            <p>Breathe smarter. Live healthier. Pollute less.</p>
          </div>
        </div>
        <nav className="marketing-footer-links" aria-label="Footer">
          <Link href="/dashboard">Live dashboard</Link>
          <Link href="/about">About</Link>
          <Link href="/privacy">Privacy</Link>
          <a href="https://open-meteo.com/en/docs/air-quality-api" target="_blank" rel="noreferrer">
            Air quality data
          </a>
        </nav>
        <p className="marketing-footer-note">
          Built for clarity — not alarm. Demo mode available when live adapters are offline.
        </p>
      </div>
    </footer>
  )
}