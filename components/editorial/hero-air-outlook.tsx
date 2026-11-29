'use client'

import { useMemo, type CSSProperties } from 'react'
import { atmosphereCssVars, atmosphereForStatus } from '@/lib/design/aqi-atmosphere'
import type { AqiStatus, HourlyForecastPoint } from '@/lib/types'

type HeroAirOutlookProps = {
  status: AqiStatus
  cityName: string
  region?: string
  aqi: number | null
  hourly: HourlyForecastPoint[]
  className?: string
  /** When false, the hero chart stands alone without repeating the headline AQI readout. */
  showReadout?: boolean
  sourceLine?: string | null
}

const VIEW_W = 520
const VIEW_H = 220
const PAD = { top: 56, right: 20, bottom: 40, left: 20 }

const GUIDE_LINES = [
  { value: 50, label: 'Good' },
  { value: 100, label: 'Moderate' },
  { value: 150, label: 'Sensitive' },
] as const

function formatHourLabel(time: string): string {
  const parsed = new Date(time)
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toLocaleTimeString(undefined, { hour: 'numeric' })
  }
  const match = time.match(/(\d{1,2}):(\d{2})/)
  if (!match) return time
  const hour = Number(match[1])
  const meridian = hour >= 12 ? 'pm' : 'am'
  const hour12 = hour % 12 || 12
  return `${hour12}${meridian}`
}

function smoothLinePath(points: { x: number; y: number }[]): string {
  if (!points.length) return ''
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`

  let path = `M ${points[0].x} ${points[0].y}`
  for (let index = 0; index < points.length - 1; index += 1) {
    const p0 = points[index - 1] ?? points[index]
    const p1 = points[index]
    const p2 = points[index + 1]
    const p3 = points[index + 2] ?? p2
    const cp1x = p1.x + (p2.x - p0.x) / 6
    const cp1y = p1.y + (p2.y - p0.y) / 6
    const cp2x = p2.x - (p3.x - p1.x) / 6
    const cp2y = p2.y - (p3.y - p1.y) / 6
    path += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`
  }
  return path
}

export function HeroAirOutlook({
  status,
  cityName,
  region,
  aqi,
  hourly,
  className = '',
  showReadout = true,
  sourceLine,
}: HeroAirOutlookProps) {
  const palette = atmosphereForStatus(status)
  const style = atmosphereCssVars(palette) as CSSProperties

  const chart = useMemo(() => {
    const series = hourly.filter(
      (point) => point.aqi !== null && Number.isFinite(point.aqi),
    ) as { time: string; aqi: number }[]

    const chartW = VIEW_W - PAD.left - PAD.right
    const chartH = VIEW_H - PAD.top - PAD.bottom
    const values = series.map((point) => point.aqi)
    const peak = values.length ? Math.max(...values) : (aqi ?? 80)
    const yMax = Math.max(120, Math.ceil((peak + 25) / 20) * 20)

    const scaleY = (value: number) =>
      PAD.top + chartH - (value / yMax) * chartH

    const points = series.map((point, index) => ({
      x: PAD.left + (index / Math.max(1, series.length - 1)) * chartW,
      y: scaleY(point.aqi),
      time: point.time,
      aqi: point.aqi,
    }))

    const linePath = smoothLinePath(points)
    const baseY = PAD.top + chartH
    const areaPath = points.length
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${baseY} L ${points[0].x.toFixed(1)} ${baseY} Z`
      : ''

    const guides = GUIDE_LINES.filter((guide) => guide.value < yMax).map((guide) => ({
      ...guide,
      y: scaleY(guide.value),
    }))

    const tickIndices =
      points.length <= 1
        ? [0]
        : [0, Math.floor(points.length / 2), points.length - 1]
    const ticks = tickIndices
      .filter((index, position, list) => list.indexOf(index) === position)
      .map((index) => points[index])
      .filter(Boolean)

    const highlightIndex = Math.min(
      Math.max(0, Math.floor(series.length / 3)),
      Math.max(0, series.length - 1),
    )
    const highlight = points[highlightIndex]

    return { series, points, linePath, areaPath, guides, ticks, highlight, yMax }
  }, [aqi, hourly])

  const outlookLabel =
    chart.series.length > 0
      ? `${chart.series.length}-hour outlook`
      : 'Outlook unavailable'

  return (
    <div
      className={`hero-air-outlook ${className}`.trim()}
      style={style}
      data-aqi-tone={status.color}
    >
      <div className="hero-air-outlook-header">
        <div className="hero-air-outlook-place">
          <span className="hero-air-outlook-eyebrow">Today&apos;s air</span>
          <span className="hero-air-outlook-city">
            {cityName}
            {region ? <span className="hero-air-outlook-region"> · {region}</span> : null}
          </span>
        </div>
        {showReadout ? (
          <div className="hero-air-outlook-readout">
            <span className="hero-air-outlook-aqi">{aqi ?? '—'}</span>
            <span className="hero-air-outlook-status">{status.label}</span>
          </div>
        ) : (
          <p className="hero-air-outlook-chart-only">Hourly outlook — see live index below</p>
        )}
      </div>

      <svg
        className="hero-air-outlook-chart"
        role="img"
        aria-label={`Hourly air quality outlook for ${cityName}; current status ${status.label}`}
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id="heroAirSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--atmo-sky-top)" />
            <stop offset="55%" stopColor="var(--atmo-sky-mid)" />
            <stop offset="100%" stopColor="var(--atmo-sky-horizon)" />
          </linearGradient>
          <linearGradient id="heroAirFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--atmo-accent)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--atmo-accent)" stopOpacity="0.02" />
          </linearGradient>
          <filter id="heroAirGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect width={VIEW_W} height={VIEW_H} fill="url(#heroAirSky)" rx="0" />

        {chart.guides.map((guide) => (
          <g key={guide.value} className="hero-air-guide">
            <line
              x1={PAD.left}
              x2={VIEW_W - PAD.right}
              y1={guide.y}
              y2={guide.y}
              stroke="var(--atmo-silhouette)"
              strokeOpacity="0.08"
              strokeDasharray="4 6"
            />
            <text
              x={VIEW_W - PAD.right}
              y={guide.y - 4}
              textAnchor="end"
              className="hero-air-guide-label"
            >
              {guide.label}
            </text>
          </g>
        ))}

        {chart.areaPath ? (
          <path d={chart.areaPath} fill="url(#heroAirFill)" stroke="none" />
        ) : null}

        {chart.linePath ? (
          <path
            d={chart.linePath}
            fill="none"
            stroke="var(--atmo-accent)"
            strokeWidth="2.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : null}

        {chart.highlight ? (
          <g filter="url(#heroAirGlow)">
            <circle
              cx={chart.highlight.x}
              cy={chart.highlight.y}
              r="5.5"
              fill="var(--atmo-accent)"
            />
            <circle cx={chart.highlight.x} cy={chart.highlight.y} r="2.5" fill="#fff" />
          </g>
        ) : null}

        {chart.ticks.map((tick) => (
          <text
            key={tick.time}
            x={tick.x}
            y={VIEW_H - 14}
            textAnchor="middle"
            className="hero-air-tick"
          >
            {formatHourLabel(tick.time)}
          </text>
        ))}
      </svg>

      <p className="hero-air-outlook-footnote">
        <span className="hero-air-outlook-dot" aria-hidden="true" />
        {outlookLabel}
        {chart.series.length > 0 ? ' · US AQI forecast' : ''}
        {sourceLine ? ` · ${sourceLine}` : ''}
      </p>
    </div>
  )
}