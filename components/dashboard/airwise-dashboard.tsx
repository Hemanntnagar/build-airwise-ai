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
import { AtmosphericSkyline } from '@/components/editorial/atmospheric-skyline'
import { MobileNav } from '@/components/layout/mobile-nav'
import { SiteMasthead } from '@/components/layout/site-masthead'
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
  const planItems = useMemo(() => routine?.items ?? [], [routine?.items])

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
    <div className="app-shell editorial-shell">
      <SiteMasthead
        activeNav={activeNav}
        language={language}
        isDemo={reading.isDemo}
        onLanguageChange={setLanguage}
        onNavigate={setActiveNav}
        onOpenNav={() => setMobileNavOpen(true)}
      />
      <MobileNav
        open={mobileNavOpen}
        activeNav={activeNav}
        onNavigate={setActiveNav}
        onClose={() => setMobileNavOpen(false)}
      />
      <main className="main-content" id="overview">
        <div className="dashboard-content editorial-canvas">
          <section className="dispatch-hero" aria-label="Today’s briefing">
            <AtmosphericSkyline
              status={status}
              cityName={selectedCity.name}
              aqi={reading.aqi}
              className="dispatch-skyline"
            />
            <div className="dispatch-hero-body">
              <div className="dispatch-lede">
                <p className="eyebrow editorial-eyebrow">
                  Field dispatch <span className="eyebrow-separator">/</span> {selectedCity.region}
                </p>
                <h1>Breathe a little easier.</h1>
                <p className="welcome-copy dispatch-dek">
                  Air over {selectedCity.name} reads as{' '}
                  <strong>{status.label.toLowerCase()}</strong>. Here is how to move through the
                  day with that in mind.
                </p>
              </div>
              <CityPicker selectedCity={selectedCity} onSelectCity={setSelectedCity} />
            </div>
          </section>

          {liveError ? <Notice>{liveError}</Notice> : null}
          {!usedFallback && cacheHit ? (
            <Notice>Showing a recent cached live reading for this location.</Notice>
          ) : null}

          <section className="reading-spread" aria-label="Current air quality summary">
            <AqiCard
              city={selectedCity}
              reading={reading}
              status={status}
              loading={loading}
              onRefresh={refresh}
            />
            <WeatherCard city={selectedCity} reading={reading} />
          </section>

          <section className="dispatch-pollutants" aria-labelledby="pollutant-heading">
            <header className="spread-header">
              <h2 id="pollutant-heading">What is in the mix</h2>
              <p>Primary pollutants shaping today&apos;s index — values follow the live adapter.</p>
            </header>
            <PollutantGrid reading={reading} />
          </section>

          <section className="analysis-spread">
            <TrendPanel city={selectedCity} reading={reading} />
            <DailyPlan
              summary={routine?.summary ?? 'Personalized tips appear after onboarding.'}
              items={planItems}
              hourly={reading.hourly}
              source={routine?.source ?? 'rules'}
              loading={routineLoading}
              error={routineError}
              onRefresh={() => void refreshRoutine()}
            />
          </section>

          <section className="dwell-spread" key={`lower-${sessionKey}`}>
            <IndoorAir
              reading={reading}
              profile={profile}
              onExplore={() => setActiveNav('Indoor Air')}
            />
            <ImpactSimulator aqi={reading.aqi} />
          </section>

          <section className="community-spread" key={`features-${sessionKey}`}>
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
    </div>
  )
}