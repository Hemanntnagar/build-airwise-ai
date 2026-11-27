'use client'

import { useMemo, useState } from 'react'
import { AqiCard } from '@/components/dashboard/aqi-card'
import { CityPicker } from '@/components/dashboard/city-picker'
import { AssistantPanel } from '@/components/dashboard/assistant-panel'
import { CommunityActions } from '@/components/dashboard/community-actions'
import { DailyPlan } from '@/components/dashboard/daily-plan'
import { DashboardFooter } from '@/components/dashboard/dashboard-footer'
import { FamilyProtection } from '@/components/dashboard/family-protection'
import { ImpactSimulator } from '@/components/dashboard/impact-simulator'
import { IndoorAir } from '@/components/dashboard/indoor-air'
import { PollutantGrid } from '@/components/dashboard/pollutant-grid'
import { SettingsPanel } from '@/components/dashboard/settings-panel'
import { TrendPanel } from '@/components/dashboard/trend-panel'
import { WeatherCard } from '@/components/dashboard/weather-card'
import { MobileNav } from '@/components/layout/mobile-nav'
import { Sidebar } from '@/components/layout/sidebar'
import { Topbar } from '@/components/layout/topbar'
import { Notice } from '@/components/ui/notice'
import { useAirQuality } from '@/hooks/use-air-quality'
import { CITIES } from '@/lib/cities'
import { getAqiStatus } from '@/lib/aqi'
import { useDailyRoutine } from '@/hooks/use-daily-routine'
import type { AssistantLanguage } from '@/lib/types'
import {
  clearAnonymousParticipantId,
  clearPersonalSustainabilityLog,
} from '@/lib/community/personal-tracking'
import { useSession } from '@/providers/session-provider'

export function AirWiseDashboard() {
  const [selectedCity, setSelectedCity] = useState(CITIES[0])
  const [activeNav, setActiveNav] = useState('Overview')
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
  const planItems = useMemo(
    () => routine?.items ?? [],
    [routine?.items],
  )

  function resetSession() {
    setSelectedCity(CITIES[0])
    setLanguage('en')
    setActiveNav('Overview')
    setMobileNavOpen(false)
    clearPersonalSustainabilityLog()
    clearAnonymousParticipantId()
    resetUserSession()
    setSessionKey((current) => current + 1)
  }

  return (
    <>
      <Sidebar activeNav={activeNav} onNavigate={setActiveNav} />
      <MobileNav
        open={mobileNavOpen}
        activeNav={activeNav}
        onNavigate={setActiveNav}
        onClose={() => setMobileNavOpen(false)}
      />
      <main className="main-content" id="overview">
        <Topbar
          activeNav={activeNav}
          language={language}
          isDemo={reading.isDemo}
          onLanguageChange={setLanguage}
          onOpenNav={() => setMobileNavOpen(true)}
        />
        <div className="dashboard-content">
          <section className="welcome-row">
            <div>
              <p className="eyebrow">
                YOUR LOCAL AIR BRIEFING <span className="eyebrow-separator">/</span> UPDATED
                CONDITIONS
              </p>
              <h1>Breathe a little easier.</h1>
              <p className="welcome-copy">
                A clearer view of today&apos;s air, and a few thoughtful ways to move through it.
              </p>
            </div>
            <CityPicker selectedCity={selectedCity} onSelectCity={setSelectedCity} />
          </section>

          {liveError ? <Notice>{liveError}</Notice> : null}
          {!usedFallback && cacheHit ? (
            <Notice>Showing a recent cached live reading for this location.</Notice>
          ) : null}

          <section className="hero-grid" aria-label="Current air quality summary">
            <AqiCard
              city={selectedCity}
              reading={reading}
              status={status}
              loading={loading}
              onRefresh={refresh}
            />
            <WeatherCard city={selectedCity} reading={reading} />
          </section>

          <PollutantGrid reading={reading} />

          <section className="content-grid">
            <TrendPanel city={selectedCity} reading={reading} />
            <DailyPlan
              summary={routine?.summary ?? 'Personalized tips appear after onboarding.'}
              items={planItems}
              source={routine?.source ?? 'rules'}
              loading={routineLoading}
              error={routineError}
              onRefresh={() => void refreshRoutine()}
            />
          </section>

          <section className="lower-grid" key={`lower-${sessionKey}`}>
            <IndoorAir
              reading={reading}
              profile={profile}
              onExplore={() => setActiveNav('Indoor Air')}
            />
            <ImpactSimulator aqi={reading.aqi} />
          </section>

          <section className="feature-grid" key={`features-${sessionKey}`}>
            <FamilyProtection
              key={`family-${profile.updatedAt ?? 'initial'}`}
              aqi={reading.aqi}
              status={status}
              profile={profile}
            />
            <CommunityActions />
          </section>

          <SettingsPanel onReset={resetSession} />

          <AssistantPanel
            key={`assistant-${sessionKey}`}
            city={selectedCity}
            reading={reading}
            language={language}
            statusLabel={status.label}
            profile={profile}
          />

          <DashboardFooter isDemo={reading.isDemo} />
        </div>
      </main>
    </>
  )
}
