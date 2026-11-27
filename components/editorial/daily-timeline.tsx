'use client'

import { useCallback, useId, useMemo, useState } from 'react'
import {
  Activity,
  House,
  Moon,
  Sunrise,
  Wind,
  type LucideIcon,
} from 'lucide-react'
import type { DailyRoutineItem } from '@/lib/routine/schemas'
import type { HourlyForecastPoint } from '@/lib/types'

const ICONS: Record<DailyRoutineItem['icon'], LucideIcon> = {
  sunrise: Sunrise,
  activity: Activity,
  house: House,
  moon: Moon,
  wind: Wind,
}

function parseHourLabel(time: string): number | null {
  const match = time.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i)
  if (!match) return null
  let hour = Number(match[1])
  const meridian = match[3]?.toLowerCase()
  if (meridian === 'pm' && hour < 12) hour += 12
  if (meridian === 'am' && hour === 12) hour = 0
  return hour
}

function aqiTone(aqi: number | null): 'clear' | 'caution' | 'limit' {
  if (aqi === null || !Number.isFinite(aqi)) return 'clear'
  if (aqi <= 100) return 'clear'
  if (aqi <= 150) return 'caution'
  return 'limit'
}

type DailyTimelineProps = {
  items: DailyRoutineItem[]
  hourly: HourlyForecastPoint[]
  loading: boolean
}

export function DailyTimeline({ items, hourly, loading }: DailyTimelineProps) {
  const listId = useId()
  const slots = useMemo(() => items.slice(0, 6), [items])
  const [activeIndex, setActiveIndex] = useState(0)

  const forecastByHour = useMemo(() => {
    const map = new Map<number, number | null>()
    for (const point of hourly) {
      const d = new Date(point.time)
      if (Number.isNaN(d.getTime())) continue
      map.set(d.getHours(), point.aqi)
    }
    return map
  }, [hourly])

  const active = slots[activeIndex] ?? slots[0]
  const ActiveIcon = active ? (ICONS[active.icon] ?? Sunrise) : Sunrise

  const moveSelection = useCallback(
    (delta: number) => {
      if (!slots.length) return
      setActiveIndex((current) => {
        const next = (current + delta + slots.length) % slots.length
        return next
      })
    },
    [slots.length],
  )

  if (!slots.length) {
    return (
      <p className="timeline-empty" role="status">
        {loading ? 'Building your day…' : 'Complete onboarding to unlock a timed plan.'}
      </p>
    )
  }

  return (
    <div className="daily-timeline">
      <div
        className="timeline-rail"
        role="tablist"
        aria-label="Recommended activities through the day"
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') {
            event.preventDefault()
            moveSelection(1)
          }
          if (event.key === 'ArrowLeft') {
            event.preventDefault()
            moveSelection(-1)
          }
        }}
      >
        {slots.map((item, index) => {
          const hour = parseHourLabel(item.time)
          const forecastAqi = hour !== null ? (forecastByHour.get(hour) ?? null) : null
          const tone = aqiTone(forecastAqi)
          const selected = index === activeIndex
          return (
            <button
              key={`${item.time}-${index}`}
              type="button"
              role="tab"
              id={`${listId}-tab-${index}`}
              aria-selected={selected}
              aria-controls={`${listId}-panel`}
              tabIndex={selected ? 0 : -1}
              className={`timeline-node tone-${tone} ${selected ? 'is-active' : ''}`}
              onClick={() => setActiveIndex(index)}
            >
              <span className="timeline-node-time">{item.time}</span>
              <span className="timeline-node-bar" aria-hidden="true" />
              <span className="timeline-node-label">{item.title}</span>
              {forecastAqi !== null ? (
                <span className="timeline-node-aqi" aria-label={`Forecast AQI ${forecastAqi}`}>
                  {forecastAqi}
                </span>
              ) : null}
            </button>
          )
        })}
      </div>

      {active ? (
        <div
          id={`${listId}-panel`}
          role="tabpanel"
          aria-labelledby={`${listId}-tab-${activeIndex}`}
          className="timeline-detail"
        >
          <div className="timeline-detail-icon" aria-hidden="true">
            <ActiveIcon size={20} strokeWidth={1.75} />
          </div>
          <div className="timeline-detail-body">
            <div className="timeline-detail-meta">
              <span>{active.time}</span>
              <span className={`priority priority-${active.priority.toLowerCase()}`}>
                {active.priority}
              </span>
            </div>
            <h3>{active.title}</h3>
            <p>{active.detail}</p>
            <p className="timeline-alt">
              <strong>Safer alternative:</strong> {active.affordableAlternative}
            </p>
            <p className="timeline-why">
              <strong>Why now:</strong> {active.explanation}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  )
}