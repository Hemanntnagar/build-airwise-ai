'use client'

import { RefreshCw, ShieldCheck } from 'lucide-react'
import { DEMO_DATA_LABEL } from '@/data/demo-air-quality'
import { SkeletonBlock } from '@/components/ui/skeleton-block'
import type { AirReading, AqiStatus, City } from '@/lib/types'

type AqiCardProps = {
  city: City
  reading: AirReading
  status: AqiStatus
  loading: boolean
  onRefresh: () => void
}

export function AqiCard({ city, reading, status, loading, onRefresh }: AqiCardProps) {
  const marker = Math.min(Math.max(((reading.aqi ?? 0) / 350) * 100, 1), 99)
  const showSkeleton = loading && !reading.updatedAt && reading.isDemo

  return (
    <article
      className={`aqi-card tone-${status.color} ${showSkeleton ? 'aqi-card--loading' : ''}`.trim()}
      aria-busy={showSkeleton}
    >
      <div className="aqi-card-top">
        <div>
          <span className="live-indicator">
            <span /> {reading.isDemo ? DEMO_DATA_LABEL : 'CURRENT CONDITIONS'}
          </span>
          <p className="aqi-location">
            {city.name} <span>·</span>{' '}
            {reading.aqiStandard === 'US_AQI' ? 'US AQI standard' : reading.aqiStandard}
          </p>
        </div>
        <button
          className="icon-button on-dark"
          type="button"
          onClick={onRefresh}
          aria-label="Refresh air quality readings"
        >
          <RefreshCw size={16} className={loading ? 'spin' : ''} />
        </button>
      </div>
      <div className="aqi-content">
        {showSkeleton ? (
          <>
            <SkeletonBlock className="aqi-skel-number" aria-label="Loading AQI" />
            <SkeletonBlock variant="text" className="aqi-skel-line" />
          </>
        ) : (
          <>
            <div>
              <p className="aqi-number">{reading.aqi ?? '—'}</p>
              <div className="aqi-unit">US AQI</div>
            </div>
            <div className="aqi-status">
              <span className="status-pill">{status.label}</span>
              <p>{status.description}</p>
            </div>
          </>
        )}
      </div>
      <div
        className="aqi-meter"
        role="img"
        aria-label={`AQI ${reading.aqi ?? 'unavailable'}; ${status.label}`}
      >
        <span style={{ left: `${marker}%` }} />
      </div>
      <div className="aqi-meter-labels">
        <span>Good</span>
        <span>Moderate</span>
        <span>Unhealthy</span>
        <span>Hazardous</span>
      </div>
      <div className="aqi-advice">
        <ShieldCheck size={17} />
        <span>{status.advice}</span>
      </div>
      <div className="aqi-source">
        {reading.source}
        {reading.updatedAt
          ? ` · Updated ${new Date(reading.updatedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`
          : ' · Example values for exploration only'}
      </div>
    </article>
  )
}
