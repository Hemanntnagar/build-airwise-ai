'use client'

import dynamic from 'next/dynamic'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { AqiCard } from '@/components/dashboard/aqi-card'
import { CityPicker } from '@/components/dashboard/city-picker'
import { AssistantPanel } from '@/components/dashboard/assistant-panel'
import { CommunityActions } from '@/components/dashboard/community-actions'
import { DailyPlan } from '@/components/dashboard/daily-plan'
import { DashboardFooter } from '@/components/dashboard/dashboard-footer'
import { DashboardQuickLinks } from '@/components/dashboard/dashboard-quick-links'
import { FamilyProtection } from '@/components/dashboard/family-protection'
import { IndoorAir } from '@/components/dashboard/indoor-air'
import { PollutantGrid } from '@/components/dashboard/pollutant-grid'
import { SettingsPanel } from '@/components/dashboard/settings-panel'
import { TrendPanel } from '@/components/dashboard/trend-panel'
import { WeatherCard } from '@/components/dashboard/weather-card'
import { HeroAirOutlook } from '@/components/editorial/hero-air-outlook'
import { DailyEnvironmentalBriefPanel } from '@/components/editorial/daily-environmental-brief'
import { PersonalImpactSnapshot } from '@/components/dashboard/personal-impact-snapshot'
import { DashboardSideRail } from '@/components/layout/dashboard-side-rail'
import { MobileNav } from '@/components/layout/mobile-nav'
import { SiteMasthead } from '@/components/layout/site-masthead'
import { Notice } from '@/components/ui/notice'
import { useAirQuality } from '@/hooks/use-air-quality'
import { useSelectedCity } from '@/hooks/use-selected-city'
import { getAqiStatus } from '@/lib/aqi'
import { useDailyRoutine } from '@/hooks/use-daily-routine'
import type { AssistantLanguage } from '@/lib/types'
import {
  clearAnonymousParticipantId,
  clearPersonalSustainabilityLog,
} from '@/lib/community/personal-tracking'
import {
  isDashboardView,
  labelForView,
  viewForLabel,
  type DashboardView,
  type NavLabel,
} from '@/lib/navigation'
import { useSession } from '@/providers/session-provider'
import { useNetworkStatus } from '@/hooks/use-network-status'

const ImpactSimulator = dynamic(
  () => import('@/components/dashboard/impact-simulator').then((mod) => mod.ImpactSimulator),
  { loading: () => <p className="plan-loading">Loading simulator…</p> },
)

export function AirWiseDashboard() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { selectedCity, setSelectedCity, resetSelectedCity } = useSelectedCity()
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [language, setLanguage] = useState<AssistantLanguage>('en')
  const [sessionKey, setSessionKey] = useState(0)
  const { profile, resetSession: resetUserSession } = useSession()
  const { reading, loading, liveError, cacheHit, usedFallback, refresh } =
    useAirQuality(selectedCity)
  const status = getAqiStatus(reading.aqi)
  const {
    routine,
    loading: routineLoading,
    error: routineError,
    refresh: refreshRoutine,
  } = useDailyRoutine(selectedCity, reading, profile, profile.onboardingCompleted)
  const planItems = useMemo(() => routine?.items ?? [], [routine?.items])
  const { online } = useNetworkStatus()

  const viewParam = searchParams.get('view')
  const activeView: DashboardView = isDashboardView(viewParam) ? viewParam : 'overview'
  const activeNav = labelForView(activeView)

  const navigate = useCallback(
    (label: NavLabel) => {
      const view = viewForLabel(label)
      const query = view === 'overview' ? '' : `?view=${view}`
      router.replace(`/dashboard${query}`, { scroll: false })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },
    [router],
  )

  useEffect(() => {
    if (viewParam && !isDashboardView(viewParam)) {
      router.replace('/dashboard', { scroll: false })
    }
  }, [viewParam, router])

  function resetSession() {
    resetSelectedCity()
    setLanguage('en')
    navigate('Overview')
    setMobileNavOpen(false)
    clearPersonalSustainabilityLog()
    clearAnonymousParticipantId()
    resetUserSession()
    setSessionKey((current) => current + 1)
  }

  const viewIntro: Record<DashboardView, { title: string; dek: string }> = {
    overview: {
      title: 'Breathe a little easier.',
      dek: `Air over ${selectedCity.name} reads as ${status.label.toLowerCase()}. Here is how to move through the day with that in mind.`,
    },
    'daily-plan': {
      title: 'Your daily plan',
      dek: 'Hourly context and personalized actions based on your profile and today’s index.',
    },
    'indoor-air': {
      title: 'Indoor air',
      dek: 'Ventilation and filtering guidance when outdoor readings influence indoor comfort.',
    },
    simulator: {
      title: 'Green commute',
      dek: 'Compare trip modes and estimate emissions you can avoid each week.',
    },
    'family-protection': {
      title: 'Family protection',
      dek: 'Outdoor time limits tuned for sensitivity and household members.',
    },
    community: {
      title: 'Community',
      dek: 'Challenges and shared actions to keep air health visible in your circle.',
    },
    assistant: {
      title: 'AI assistant',
      dek: 'Grounded answers about air quality, routines, and lower-emission choices.',
    },
    settings: {
      title: 'Settings',
      dek: 'Session, privacy, and data preferences for this browser.',
    },
  }

  const intro = viewIntro[activeView]

  return (
    <div className="app-shell editorial-shell dashboard-with-rail">
      <SiteMasthead
        activeNav={activeNav}
        language={language}
        isDemo={reading.isDemo}
        layout="dashboard"
        onLanguageChange={setLanguage}
        onNavigate={navigate}
        onOpenNav={() => setMobileNavOpen(true)}
      />
      <MobileNav
        open={mobileNavOpen}
        activeNav={activeNav}
        onNavigate={navigate}
        onClose={() => setMobileNavOpen(false)}
      />
      <div className="dashboard-frame">
        <DashboardSideRail activeNav={activeNav} onNavigate={navigate} />
        <main className="main-content" id="overview">
        <div className="dashboard-content editorial-canvas">
          <section className="dispatch-hero dashboard-view-hero" aria-label="Today’s briefing">
            <div className="dispatch-hero-viz">
              <HeroAirOutlook
                status={status}
                cityName={selectedCity.name}
                region={selectedCity.region}
                aqi={reading.aqi}
                hourly={reading.hourly}
                showReadout={false}
                sourceLine={
                  reading.isDemo
                    ? 'Sample outlook'
                    : reading.updatedAt
                      ? `Live via ${reading.source}`
                      : reading.source
                }
              />
            </div>
            <div className="dispatch-hero-body">
              <div className="dispatch-lede">
                <p className="eyebrow editorial-eyebrow">
                  {activeNav} <span className="eyebrow-separator">/</span> {selectedCity.region}
                </p>
                <h1>{intro.title}</h1>
                <p className="welcome-copy dispatch-dek">{intro.dek}</p>
              </div>
              <CityPicker selectedCity={selectedCity} onSelectCity={setSelectedCity} />
            </div>
          </section>

          {!online ? (
            <Notice>
              You appear offline. Showing the last available values until the connection returns.
            </Notice>
          ) : null}
          {liveError ? <Notice>{liveError}</Notice> : null}
          {!usedFallback && cacheHit ? (
            <Notice>Showing a recent cached live reading for this location.</Notice>
          ) : null}

          {activeView === 'overview' ? (
            <>
              <DailyEnvironmentalBriefPanel
                reading={reading}
                profile={profile}
                status={status}
                loading={loading}
              />
              <section className="reading-spread" aria-label="Current air quality summary">
                <AqiCard
                  city={selectedCity}
                  reading={reading}
                  status={status}
                  loading={loading}
                  onRefresh={refresh}
                />
                <WeatherCard city={selectedCity} reading={reading} loading={loading} />
              </section>
              <section className="dispatch-pollutants" aria-labelledby="pollutant-heading">
                <header className="spread-header">
                  <h2 id="pollutant-heading">What is in the mix</h2>
                  <p>Primary pollutants shaping today&apos;s index — values follow the live adapter.</p>
                </header>
                <PollutantGrid reading={reading} />
              </section>
              <div className="analysis-spread">
                <TrendPanel
                  city={selectedCity}
                  reading={reading}
                  profile={profile}
                  loading={loading}
                />
                <PersonalImpactSnapshot
                  reading={reading}
                  profile={profile}
                  onOpenSimulator={() => navigate('Green Commute')}
                />
              </div>
              <DashboardQuickLinks onNavigate={navigate} />
            </>
          ) : null}

          {activeView === 'daily-plan' ? (
            <section className="view-single-column">
              <DailyPlan
                summary={routine?.summary ?? 'Personalized tips appear after onboarding.'}
                items={planItems}
                hourly={reading.hourly}
                source={routine?.source ?? 'rules'}
                loading={routineLoading}
                error={routineError}
                onRefresh={() => void refreshRoutine()}
              />
              <TrendPanel
                city={selectedCity}
                reading={reading}
                profile={profile}
                loading={routineLoading}
              />
            </section>
          ) : null}

          {activeView === 'indoor-air' ? (
            <section className="view-single-column">
              <IndoorAir
                reading={reading}
                profile={profile}
                onExplore={() => navigate('Indoor Air')}
              />
            </section>
          ) : null}

          {activeView === 'simulator' ? (
            <section className="view-single-column">
              <ImpactSimulator aqi={reading.aqi} />
            </section>
          ) : null}

          {activeView === 'family-protection' ? (
            <section className="view-single-column" key={`family-${profile.updatedAt ?? 'initial'}`}>
              <FamilyProtection
                aqi={reading.aqi}
                status={status}
                profile={profile}
              />
            </section>
          ) : null}

          {activeView === 'community' ? (
            <section className="view-single-column" key={`community-${sessionKey}`}>
              <CommunityActions />
            </section>
          ) : null}

          {activeView === 'assistant' ? (
            <section className="view-single-column" key={`assistant-${sessionKey}`}>
              <AssistantPanel
                city={selectedCity}
                reading={reading}
                language={language}
                statusLabel={status.label}
                profile={profile}
              />
            </section>
          ) : null}

          {activeView === 'settings' ? (
            <section className="view-single-column">
              <SettingsPanel onReset={resetSession} />
            </section>
          ) : null}

          <DashboardFooter isDemo={reading.isDemo} />
        </div>
        </main>
      </div>
    </div>
  )
}