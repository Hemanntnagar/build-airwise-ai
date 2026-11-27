'use client'

import { useMemo, useState } from 'react'
import { Leaf } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { LifestyleComparison } from '@/components/editorial/lifestyle-comparison'
import { Panel } from '@/components/ui/panel'
import { planGreenCommute } from '@/lib/commute-planner'
import {
  EMISSION_FACTOR_REFERENCE,
  TRANSPORT_MODE_LABELS,
  TRANSPORT_MODES,
  compareEmissionsScenarios,
  type TransportMode,
} from '@/lib/emissions'
import type { AirReading } from '@/lib/types'

type ImpactSimulatorProps = {
  aqi: AirReading['aqi']
}

export function ImpactSimulator({ aqi }: ImpactSimulatorProps) {
  const [distance, setDistance] = useState(12)
  const [tripsPerWeek, setTripsPerWeek] = useState(10)
  const [occupancy, setOccupancy] = useState(1)
  const [currentMode, setCurrentMode] = useState<TransportMode>('car')
  const [alternativeMode, setAlternativeMode] = useState<TransportMode>('transit')

  const commutePlan = useMemo(
    () =>
      planGreenCommute({
        distanceKm: distance,
        tripsPerWeek,
        occupancy,
        currentMode,
        aqi,
      }),
    [distance, tripsPerWeek, occupancy, currentMode, aqi],
  )

  const whatIf = useMemo(
    () =>
      compareEmissionsScenarios(
        { distanceKm: distance, tripsPerWeek, occupancy, mode: currentMode },
        { distanceKm: distance, tripsPerWeek, occupancy, mode: alternativeMode },
      ),
    [distance, tripsPerWeek, occupancy, currentMode, alternativeMode],
  )

  const weeklySavings = whatIf.weeklyDeltaKg
  const chartData = commutePlan.comparisonChart.map((row) => ({
    name: row.label,
    emissions: row.emissionsKg,
    exposure: row.exposureIndex,
  }))

  return (
    <Panel
      id="simulator"
      className="impact-panel"
      eyebrow="YOUR EVERYDAY IMPACT"
      title="Green commute & what-if simulator"
      subtitle={
        commutePlan.safetyFirst
          ? 'Safety-first ranking while air is unhealthy — then CO₂ comparisons.'
          : 'Illustrative CO₂ and exposure estimate, not a city-AQI prediction.'
      }
      action={
        <span className="impact-badge">
          <Leaf size={13} /> {commutePlan.safetyFirst ? 'Safety first' : 'Estimate'}
        </span>
      }
    >
      <div className="sim-controls">
        <label htmlFor="travel-distance">
          One-way trip distance <b>{distance} km</b>
        </label>
        <input
          id="travel-distance"
          type="range"
          min="2"
          max="50"
          step="1"
          value={distance}
          onChange={(event) => setDistance(Number(event.target.value))}
        />
        <label htmlFor="trips-per-week">
          One-way trips per week <b>{tripsPerWeek}</b>
        </label>
        <input
          id="trips-per-week"
          type="range"
          min="1"
          max="20"
          step="1"
          value={tripsPerWeek}
          onChange={(event) => setTripsPerWeek(Number(event.target.value))}
        />
        <label htmlFor="vehicle-occupancy">
          People per vehicle <b>{occupancy}</b>
        </label>
        <input
          id="vehicle-occupancy"
          type="range"
          min="1"
          max="5"
          step="1"
          value={occupancy}
          onChange={(event) => setOccupancy(Number(event.target.value))}
        />
        <div className="sim-fields">
          <label htmlFor="current-mode">Current behavior</label>
          <select
            id="current-mode"
            value={currentMode}
            onChange={(event) => setCurrentMode(event.target.value as TransportMode)}
          >
            {TRANSPORT_MODES.map((mode) => (
              <option key={mode} value={mode}>
                {TRANSPORT_MODE_LABELS[mode]}
              </option>
            ))}
          </select>
          <label htmlFor="alternative-mode">What-if alternative</label>
          <select
            id="alternative-mode"
            value={alternativeMode}
            onChange={(event) => setAlternativeMode(event.target.value as TransportMode)}
          >
            {TRANSPORT_MODES.map((mode) => (
              <option key={mode} value={mode}>
                {TRANSPORT_MODE_LABELS[mode]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="commute-planner-headline">
        <b>{commutePlan.headline}</b> {commutePlan.headlineExplanation}
      </p>

      <div
        className="chart-wrap impact-chart-wrap"
        role="img"
        aria-label="Comparison of weekly emissions and illustrative exposure by commute mode"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
            <CartesianGrid stroke="#edf0ef" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fill: '#4d5c54', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              yAxisId="left"
              tick={{ fill: '#4d5c54', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              tick={{ fill: '#4d5c54', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{ borderRadius: 12, border: '1px solid #e7ece9', fontSize: 12 }}
              formatter={(value, name) => [
                value,
                name === 'emissions' ? 'kg CO₂e / week' : 'Exposure index',
              ]}
            />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Bar
              yAxisId="left"
              dataKey="emissions"
              name="Emissions"
              fill="#46a375"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              yAxisId="right"
              dataKey="exposure"
              name="Exposure"
              fill="#7ab8d4"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <ul className="affordable-alt-list">
        {commutePlan.affordableAlternatives.map((alt) => (
          <li key={alt.mode}>
            <b>{alt.label}</b> · {alt.costBand} · {alt.weeklyEmissionsKg.toFixed(2)} kg/week ·
            exposure {alt.weeklyExposureIndex}
            <p>{alt.explanation}</p>
            {alt.safetyCaution ? <p className="alt-safety">{alt.safetyCaution}</p> : null}
          </li>
        ))}
      </ul>

      <LifestyleComparison
        currentMode={currentMode}
        alternativeMode={alternativeMode}
        currentDailyKg={whatIf.current.weekdayAverageKg}
        alternativeDailyKg={whatIf.alternative.weekdayAverageKg}
        weeklyDeltaKg={weeklySavings}
      />

      <div className="impact-result">
        <div>
          <span>
            {weeklySavings >= 0 ? 'What-if weekly CO₂e savings' : 'What-if weekly CO₂e increase'}
          </span>
          <b>
            {Math.abs(weeklySavings).toFixed(2)} <small>kg</small>
          </b>
          <small>{whatIf.explanation}</small>
        </div>
        <span className="result-arrow">
          <Leaf size={18} />
        </span>
      </div>
      <div className="emissions-comparison">
        <div>
          <span>Current · weekday avg.</span>
          <b>{whatIf.current.weekdayAverageKg.toFixed(2)} kg/day</b>
          <small>
            {whatIf.current.weeklyKg.toFixed(2)} kg/week ·{' '}
            {(whatIf.current.annualKg / 1000).toFixed(2)} t/year
          </small>
        </div>
        <div>
          <span>What-if · weekday avg.</span>
          <b>{whatIf.alternative.weekdayAverageKg.toFixed(2)} kg/day</b>
          <small>
            {whatIf.alternative.weeklyKg.toFixed(2)} kg/week ·{' '}
            {(whatIf.alternative.annualKg / 1000).toFixed(2)} t/year
          </small>
        </div>
      </div>
      <p className="impact-caveat">
        Planning estimate only. Simplified reference factors in kg CO₂e/passenger-km; actual
        vehicle, fuel, occupancy and grid mix vary.{' '}
        <a href={EMISSION_FACTOR_REFERENCE} target="_blank" rel="noreferrer">
          Factor methodology reference
        </a>
        . Route-level pollution exposure is not modeled; follow local air-quality alerts first —
        severe AQI always overrides sustainability suggestions in this panel.
      </p>
    </Panel>
  )
}
