import Link from 'next/link'
import {
  ArrowRight,
  BarChart3,
  Bot,
  CloudSun,
  Home,
  Leaf,
  MapPin,
  Shield,
  Users,
  Wind,
} from 'lucide-react'
import { CITIES } from '@/lib/cities'
import { MarketingFooter, MarketingHeader } from '@/components/marketing/site-chrome'

const FEATURES = [
  {
    icon: CloudSun,
    title: 'Live local readings',
    body: 'US AQI, pollutants, and weather context for cities you actually move through.',
  },
  {
    icon: BarChart3,
    title: 'Daily plan that adapts',
    body: 'Outdoor windows, commute timing, and sensitivity-aware tips from your profile.',
  },
  {
    icon: Home,
    title: 'Indoor air guidance',
    body: 'Ventilation and filter choices tuned to what is outside your door.',
  },
  {
    icon: Leaf,
    title: 'Greener commute math',
    body: 'See emissions saved when you shift modes — trips, distance, and occupancy.',
  },
  {
    icon: Shield,
    title: 'Family protection',
    body: 'Household-specific outdoor limits when the index runs hot.',
  },
  {
    icon: Bot,
    title: 'Multilingual assistant',
    body: 'Ask grounded questions in English, Hindi, or Hinglish with live city context.',
  },
] as const

const STEPS = [
  {
    step: '01',
    title: 'Choose your city',
    body: 'Search global locations or use geolocation. Cached readings keep the UI responsive.',
  },
  {
    step: '02',
    title: 'Shape your profile',
    body: 'Tell us about sensitivity, commute, and household — onboarding takes about a minute.',
  },
  {
    step: '03',
    title: 'Act on today’s air',
    body: 'Jump between focused workspace views: plan, indoor, commute, community, and AI help.',
  },
] as const

export function LandingPage() {
  const cityPreview = CITIES.slice(0, 6)

  return (
    <div className="marketing-shell">
      <MarketingHeader />
      <main id="main" tabIndex={-1}>
        <section className="marketing-hero" aria-labelledby="hero-heading">
          <div className="marketing-hero-copy">
            <p className="marketing-eyebrow">Environmental intelligence for everyday life</p>
            <h1 id="hero-heading">Know the air. Plan your day. Cut emissions with intent.</h1>
            <p className="marketing-lead">
              AirWise AI turns open air-quality data into calm, practical guidance — a full dashboard
              with live readings, personalized routines, and tools your household can actually use.
            </p>
            <div className="marketing-hero-actions">
              <Link href="/dashboard" className="marketing-button marketing-button-primary">
                Launch dashboard
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <a href="#how-it-works" className="marketing-button marketing-button-ghost">
                See how it works
              </a>
            </div>
            <ul className="marketing-hero-metrics" aria-label="Highlights">
              <li>
                <Users size={18} aria-hidden="true" />
                <span>Profile-aware daily plans</span>
              </li>
              <li>
                <MapPin size={18} aria-hidden="true" />
                <span>{CITIES.length}+ cities in the catalog</span>
              </li>
              <li>
                <Wind size={18} aria-hidden="true" />
                <span>Open-Meteo air quality API</span>
              </li>
            </ul>
          </div>
          <div className="marketing-hero-panel" aria-hidden="true">
            <h2>Dashboard workspace</h2>
            <p className="marketing-panel-label">Switched views — not one endless scroll</p>
            <ol className="marketing-panel-chapters">
              <li className="is-active">Overview</li>
              <li>My Daily Plan</li>
              <li>Indoor Air</li>
              <li>Green Commute</li>
              <li>AI Assistant</li>
            </ol>
            <p className="marketing-panel-preview">
              <span className="marketing-preview-aqi">42</span>
              <span className="marketing-preview-label">Good · PM2.5 stable</span>
            </p>
          </div>
        </section>

        <section className="marketing-trust" aria-label="Trust and data">
          <p>Powered by transparent adapters</p>
          <ul>
            <li>Open-Meteo Air Quality</li>
            <li>US EPA AQI scale</li>
            <li>Guest or synced profiles</li>
            <li>Rate-limited assistant API</li>
          </ul>
        </section>

        <section id="features" className="marketing-features" aria-labelledby="features-heading">
          <header className="marketing-section-header">
            <p className="marketing-eyebrow">What you get</p>
            <h2 id="features-heading">A complete air-health workspace</h2>
            <p>
              Each area of the product opens in its own view — like a professional SaaS app — so
              you can focus on one decision at a time.
            </p>
          </header>
          <ul className="marketing-feature-grid">
            {FEATURES.map(({ icon: Icon, title, body }) => (
              <li key={title} className="marketing-feature-card">
                <span className="marketing-feature-icon" aria-hidden="true">
                  <Icon size={22} strokeWidth={1.5} />
                </span>
                <h3>{title}</h3>
                <p>{body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="how-it-works" className="marketing-steps" aria-labelledby="steps-heading">
          <header className="marketing-section-header">
            <p className="marketing-eyebrow">How it works</p>
            <h2 id="steps-heading">From login to action in three beats</h2>
          </header>
          <ol className="marketing-step-list">
            {STEPS.map(({ step, title, body }) => (
              <li key={step}>
                <span className="marketing-step-num">{step}</span>
                <h3>{title}</h3>
                <p>{body}</p>
              </li>
            ))}
          </ol>
          <div className="marketing-steps-cta">
            <Link href="/dashboard" className="marketing-button marketing-button-primary">
              Start with your city
            </Link>
          </div>
        </section>

        <section id="data" className="marketing-cities" aria-labelledby="cities-heading">
          <header className="marketing-section-header">
            <p className="marketing-eyebrow">Coverage</p>
            <h2 id="cities-heading">Start anywhere in the catalog</h2>
            <p>Pick a city in the dashboard — readings follow your selection across every view.</p>
          </header>
          <ul className="marketing-city-pills">
            {cityPreview.map((city) => (
              <li key={city.name}>
                <MapPin size={14} aria-hidden="true" />
                {city.name}
                <span>{city.region}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="marketing-cta-band" aria-labelledby="cta-heading">
          <h2 id="cta-heading">Ready to breathe a little easier?</h2>
          <p>Open the dashboard for live air quality and personalized guidance.</p>
          <Link href="/dashboard" className="marketing-button marketing-button-primary marketing-button-invert">
            Go to dashboard
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </section>
      </main>
      <MarketingFooter />
    </div>
  )
}
