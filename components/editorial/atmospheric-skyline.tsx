'use client'

import type { CSSProperties } from 'react'
import { atmosphereCssVars, atmosphereForStatus } from '@/lib/design/aqi-atmosphere'
import type { AqiStatus } from '@/lib/types'

type AtmosphericSkylineProps = {
  status: AqiStatus
  cityName: string
  aqi: number | null
  className?: string
}

export function AtmosphericSkyline({
  status,
  cityName,
  aqi,
  className = '',
}: AtmosphericSkylineProps) {
  const palette = atmosphereForStatus(status)
  const style = atmosphereCssVars(palette) as CSSProperties

  return (
    <svg
      role="img"
      aria-label={`Skyline atmosphere for ${cityName}; air quality ${status.label}`}
      className={`atmo-skyline ${className}`.trim()}
      style={style}
      viewBox="0 0 1200 220"
      preserveAspectRatio="xMidYMax slice"
    >
      <defs>
        <linearGradient id="atmoSkyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--atmo-sky-top)" />
          <stop offset="55%" stopColor="var(--atmo-sky-mid)" />
          <stop offset="100%" stopColor="var(--atmo-sky-horizon)" />
        </linearGradient>
        <filter id="atmoSoftHaze" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
      </defs>
      <rect width="1200" height="220" fill="url(#atmoSkyGrad)" />
      <ellipse
        cx="600"
        cy="200"
        rx="520"
        ry="80"
        fill="var(--atmo-haze)"
        filter="url(#atmoSoftHaze)"
      />
      <path
        fill="var(--atmo-silhouette)"
        d="M0 220 V148 L42 148 L42 118 L88 118 L88 96 L120 96 L120 132 L168 132 L168 88 L210 88 L210 142 L256 142 L256 72 L298 72 L298 128 L340 128 L340 108 L392 108 L392 156 L438 156 L438 82 L480 82 L480 138 L528 138 L528 98 L576 98 L576 152 L620 152 L620 64 L672 64 L672 148 L720 148 L720 102 L768 102 L768 158 L820 158 L820 76 L872 76 L872 142 L920 142 L920 112 L968 112 L968 168 L1016 168 L1016 94 L1064 94 L1064 150 L1112 150 L1112 124 L1160 124 L1160 220 H0 Z"
      />
      <rect x="0" y="212" width="1200" height="8" fill="var(--atmo-accent)" opacity="0.35" />
      <text
        x="32"
        y="36"
        fill="var(--atmo-silhouette)"
        opacity="0.85"
        fontFamily="var(--font-body)"
        fontSize="11"
        letterSpacing="2"
        aria-hidden="true"
      >
        {cityName.toUpperCase()}
      </text>
      {aqi !== null ? (
        <text
          x="1168"
          y="36"
          textAnchor="end"
          fill="var(--atmo-silhouette)"
          fontFamily="var(--font-display)"
          fontSize="22"
          fontWeight="600"
          aria-hidden="true"
        >
          {aqi}
        </text>
      ) : null}
    </svg>
  )
}