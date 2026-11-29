'use client'

import { useCallback, useId, useMemo, useState } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Panel } from '@/components/ui/panel'
import { DEMO_DATA_LABEL } from '@/data/demo-air-quality'
import {
  findLowerExposureWindows,
  sensitivityExposureThreshold,
  type ExposureWindow,
} from '@/lib/forecast/exposure-windows'
import type { LifestyleProfile } from '@/lib/profile/schemas'
import type { AirReading, City } from '@/lib/types'

type TrendPanelProps = {
  city: City
  reading: AirReading
  profile?: LifestyleProfile
  loading?: boolean
}

function formatHourTick(time: string): string {
  const d = new Date(time)
  if (Number.isNaN(d.getTime())) return time
  return d.toLocaleTimeString(undefined, { hour: 'numeric' })
}

function windowRange(windows: ExposureWindow[]): { x1?: string; x2?: string }[] {
  return windows.map((window) => ({ x1: window.startTime, x2: window.endTime }))
}

export function TrendPanel({ city, reading, profile, loading }: TrendPanelProps) {
  const chartId = useId()
  const threshold = sensitivityExposureThreshold(profile?.sensitivity ?? 'none')
  const windows = useMemo(
    () => findLowerExposureWindows(reading.hourly, { maxAqi: threshold, minHours: 2, limit: 3 }),
    [reading.hourly, threshold],
  )
  const chartData = useMemo(
    () =>
      reading.hourly.map((point) => ({
        ...point,
        label: formatHourTick(point.time),
      })),
    [reading.hourly],
  )

  const [focusIndex, setFocusIndex] = useState(0)
  const validIndices = useMemo(
    () => chartData.map((point, index) => (point.aqi !== null ? index : null)).filter((i) => i !== null) as number[],
    [chartData],
  )

  const moveFocus = useCallback(
    (delta: number) => {
      if (!validIndices.length) return
      setFocusIndex((current) => {
        const pos = validIndices.indexOf(current)
        const base = pos >= 0 ? pos : 0
        const next = (base + delta + validIndices.length) % validIndices.length
        return validIndices[next]
      })
    },
    [validIndices],
  )

  const focusPoint = chartData[focusIndex]

  return (
    <Panel
      className="trend-panel forecast-panel"
      eyebrow="NEXT 24 HOURS"
      title="AQI forecast & lower-exposure windows"
      subtitle={`${
        reading.isDemo
          ? 'Illustrative sample trend'
          : reading.forecastAvailable
            ? 'Hourly forecast available'
            : 'Forecast unavailable'
      } · ${city.name} · planning threshold ≤ ${threshold} US AQI`}
      action={
        <span className="trend-key">
          <i /> US AQI
        </span>
      }
    >
      {windows.length ? (
        <ul className="exposure-window-list" aria-label="Lower-exposure windows in the next day">
          {windows.map((window) => (
            <li key={`${window.startTime}-${window.endTime}`}>
              <button
                type="button"
                className="exposure-window-chip"
                onClick={() => {
                  const idx = chartData.findIndex((point) => point.time === window.startTime)
                  if (idx >= 0) setFocusIndex(idx)
                }}
              >
                <span className="exposure-window-chip-time">
                  {window.startLabel}–{window.endLabel}
                </span>
                <span className="exposure-window-chip-aqi">avg {window.avgAqi}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="exposure-window-empty" role="status">
          No multi-hour span at or below {threshold} US AQI in this forecast — favor shorter outdoor blocks.
        </p>
      )}

      <div
        className="chart-wrap forecast-chart-wrap"
        role="img"
        aria-label={
          reading.isDemo
            ? 'Illustrative sample AQI trend, not a forecast'
            : 'Interactive hourly air quality forecast chart'
        }
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') {
            event.preventDefault()
            moveFocus(1)
          }
          if (event.key === 'ArrowLeft') {
            event.preventDefault()
            moveFocus(-1)
          }
        }}
        aria-describedby={`${chartId}-focus`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 8, right: 4, bottom: 0, left: -22 }}>
            <defs>
              <linearGradient id="aqiFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6bd3a2" stopOpacity={0.24} />
                <stop offset="100%" stopColor="#6bd3a2" stopOpacity={0.01} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#edf0ef" vertical={false} />
            <XAxis
              dataKey="time"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#4d5c54', fontSize: 11 }}
              interval={3}
              tickFormatter={formatHourTick}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#4d5c54', fontSize: 11 }}
              domain={[0, 'dataMax + 30']}
            />
            {windowRange(windows).map((range, index) =>
              range.x1 && range.x2 ? (
                <ReferenceArea
                  key={`${range.x1}-${index}`}
                  x1={range.x1}
                  x2={range.x2}
                  fill="#2d5c45"
                  fillOpacity={0.08}
                  strokeOpacity={0}
                />
              ) : null,
            )}
            <Tooltip
              contentStyle={{ borderRadius: 4, border: '1px solid #e7ece9', fontSize: 12 }}
              formatter={(value) => [`${value ?? '—'} AQI`, 'Forecast']}
              labelFormatter={(label) =>
                typeof label === 'string' ? formatHourTick(label) : String(label ?? '')
              }
            />
            <Area
              type="monotone"
              dataKey="aqi"
              stroke="#32a873"
              strokeWidth={2.5}
              fill="url(#aqiFill)"
              activeDot={{ r: 4, fill: '#24895c' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <p className="forecast-focus-readout" id={`${chartId}-focus`}>
        {loading ? (
          'Loading forecast…'
        ) : focusPoint?.aqi != null ? (
          <>
            Selected hour <strong>{focusPoint.label}</strong>: US AQI <strong>{focusPoint.aqi}</strong>
          </>
        ) : (
          'Select a point with arrow keys while the chart is focused.'
        )}
      </p>

      <div className="chart-footnote">
        <span className="footnote-dot" />
        {reading.isDemo
          ? `${DEMO_DATA_LABEL} · Illustrative sample trend, not a live forecast`
          : `Forecast from ${reading.source} · Open-Meteo US AQI · ${reading.updatedAt ? `Updated ${new Date(reading.updatedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}` : 'Timestamp pending'}`}
      </div>
    </Panel>
  )
}