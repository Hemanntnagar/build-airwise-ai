'use client'

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Panel } from '@/components/ui/panel'
import { DEMO_DATA_LABEL } from '@/data/demo-air-quality'
import type { AirReading, City } from '@/lib/types'

type TrendPanelProps = {
  city: City
  reading: AirReading
}

export function TrendPanel({ city, reading }: TrendPanelProps) {
  return (
    <Panel
      className="trend-panel"
      eyebrow="A LOOK AHEAD"
      title="Air quality trend"
      subtitle={`${
        reading.isDemo
          ? 'Illustrative sample trend'
          : reading.forecastAvailable
            ? 'Hourly forecast available'
            : 'Forecast unavailable'
      } · ${city.name}`}
      action={
        <span className="trend-key">
          <i /> US AQI
        </span>
      }
    >
      <div
        className="chart-wrap"
        role="img"
        aria-label={
          reading.isDemo
            ? 'Illustrative sample AQI trend, not a forecast'
            : 'Hourly air quality forecast chart'
        }
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={reading.hourly} margin={{ top: 8, right: 4, bottom: 0, left: -22 }}>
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
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#4d5c54', fontSize: 11 }}
              domain={[0, 'dataMax + 30']}
            />
            <Tooltip
              contentStyle={{ borderRadius: 12, border: '1px solid #e7ece9', fontSize: 12 }}
              formatter={(value) => [`${value ?? '—'} AQI`, 'Forecast']}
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
      <div className="chart-footnote">
        <span className="footnote-dot" />
        {reading.isDemo
          ? `${DEMO_DATA_LABEL} · Illustrative sample trend, not a live forecast`
          : 'Forecast from Open-Meteo · US AQI · For planning, not an official alert'}
      </div>
    </Panel>
  )
}
