'use client'

import { useMemo } from 'react'
import { composeDailyEnvironmentalBrief } from '@/lib/brief/compose-daily-brief'
import {
  findLowerExposureWindows,
  sensitivityExposureThreshold,
} from '@/lib/forecast/exposure-windows'
import type { LifestyleProfile } from '@/lib/profile/schemas'
import type { AirReading, AqiStatus } from '@/lib/types'
import { SkeletonBlock } from '@/components/ui/skeleton-block'

type DailyEnvironmentalBriefProps = {
  reading: AirReading
  profile: LifestyleProfile
  status: AqiStatus
  loading: boolean
}

export function DailyEnvironmentalBriefPanel({
  reading,
  profile,
  status,
  loading,
}: DailyEnvironmentalBriefProps) {
  const brief = useMemo(() => {
    const threshold = sensitivityExposureThreshold(profile.sensitivity)
    const windows = findLowerExposureWindows(reading.hourly, {
      maxAqi: threshold,
      minHours: 2,
    })
    return composeDailyEnvironmentalBrief({ reading, profile, status, windows })
  }, [reading, profile, status])

  if (loading && reading.aqi === null) {
    return (
      <section className="env-brief env-brief--loading" aria-busy="true" aria-label="Loading brief">
        <SkeletonBlock variant="text" className="env-brief-skel-title" />
        <SkeletonBlock variant="text" className="env-brief-skel-line" />
        <SkeletonBlock variant="text" className="env-brief-skel-line env-brief-skel-line--short" />
      </section>
    )
  }

  return (
    <section className="env-brief" aria-labelledby="env-brief-heading">
      <header className="env-brief-header">
        <p className="eyebrow editorial-eyebrow">Daily field brief</p>
        <h2 id="env-brief-heading">{brief.salutation}</h2>
      </header>
      <p className="env-brief-lead">{brief.lead}</p>
      {brief.windowsLine ? <p className="env-brief-windows">{brief.windowsLine}</p> : null}
      <ul className="env-brief-list">
        {brief.bullets.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <footer className="env-brief-meta">
        <span>{brief.attribution}</span>
        <span aria-hidden="true">·</span>
        <time dateTime={reading.updatedAt ?? undefined}>{brief.generatedAt}</time>
      </footer>
    </section>
  )
}