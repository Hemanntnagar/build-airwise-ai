import { CloudSun } from 'lucide-react'
import { DEMO_DATA_LABEL } from '@/data/demo-air-quality'
import { SkeletonBlock } from '@/components/ui/skeleton-block'
import type { AirReading, City } from '@/lib/types'

type WeatherCardProps = {
  city: City
  reading: AirReading
  loading?: boolean
}

export function WeatherCard({ city, reading, loading }: WeatherCardProps) {
  const showSkeleton = Boolean(loading) && reading.temperature === null && reading.isDemo

  return (
    <article className={`weather-card ${showSkeleton ? 'weather-card--loading' : ''}`.trim()}>
      <div className="weather-top">
        <span className="weather-icon">
          <CloudSun size={20} />
        </span>
        <span className="weather-label">LOCAL WEATHER</span>
        <span className="weather-location">{city.name}</span>
      </div>
      <div className="weather-temp">
        {showSkeleton ? (
          <SkeletonBlock className="weather-skel-temp" aria-label="Loading temperature" />
        ) : (
          <>
            {reading.temperature ?? '—'}
            <span>°C</span>
          </>
        )}
      </div>
      <p className="weather-summary">
        {reading.humidity !== null
          ? `Humidity ${reading.humidity}%`
          : 'Weather conditions unavailable'}
      </p>
      <div className="weather-divider" />
      <div className="weather-stats">
        <div>
          <span>WIND</span>
          <b>
            {reading.windSpeed ?? '—'} <small>km/h</small>
          </b>
        </div>
        <div>
          <span>HUMIDITY</span>
          <b>
            {reading.humidity ?? '—'}
            <small>%</small>
          </b>
        </div>
        <div>
          <span>OUTLOOK</span>
          <b>{reading.aqi !== null && reading.aqi > 150 ? 'Take care' : 'Fair'}</b>
        </div>
      </div>
      <p className="weather-footnote">
        {reading.isDemo
          ? `${DEMO_DATA_LABEL} · Sample weather values for exploration only.`
          : 'Outdoor conditions can change. Recheck before heading out.'}
      </p>
    </article>
  )
}
