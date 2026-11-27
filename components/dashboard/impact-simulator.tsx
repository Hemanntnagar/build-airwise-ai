'use client'

import { useState } from 'react'
import { Leaf } from 'lucide-react'
import { Panel } from '@/components/ui/panel'
import {
  EMISSION_FACTOR_REFERENCE,
  TRANSPORT_MODE_LABELS,
  TRANSPORT_MODES,
  calculateEmissions,
  type TransportMode,
} from '@/lib/emissions'

export function ImpactSimulator() {
  const [distance, setDistance] = useState(12)
  const [tripsPerWeek, setTripsPerWeek] = useState(10)
  const [occupancy, setOccupancy] = useState(1)
  const [currentMode, setCurrentMode] = useState<TransportMode>('car')
  const [alternativeMode, setAlternativeMode] = useState<TransportMode>('transit')

  const currentEmissions = calculateEmissions({
    distanceKm: distance,
    tripsPerWeek,
    occupancy,
    mode: currentMode,
  })
  const alternativeEmissions = calculateEmissions({
    distanceKm: distance,
    tripsPerWeek,
    occupancy,
    mode: alternativeMode,
  })
  const weeklySavings = currentEmissions.weeklyKg - alternativeEmissions.weeklyKg

  return (
    <Panel
      id="simulator"
      className="impact-panel"
      eyebrow="YOUR EVERYDAY IMPACT"
      title="Try a lighter commute"
      subtitle="Illustrative CO₂ estimate, not a city-AQI prediction."
      action={
        <span className="impact-badge">
          <Leaf size={13} /> Estimate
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
          <label htmlFor="alternative-mode">Alternative</label>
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
      <div className="impact-result">
        <div>
          <span>
            {weeklySavings >= 0
              ? 'Potential weekly CO₂e savings'
              : 'Estimated weekly CO₂e increase'}
          </span>
          <b>
            {Math.abs(weeklySavings).toFixed(2)} <small>kg</small>
          </b>
        </div>
        <span className="result-arrow">
          <Leaf size={18} />
        </span>
      </div>
      <div className="emissions-comparison">
        <div>
          <span>Current · weekday avg.</span>
          <b>{(currentEmissions.weeklyKg / 5).toFixed(2)} kg/day</b>
          <small>
            {currentEmissions.weeklyKg.toFixed(2)} kg/week ·{' '}
            {(currentEmissions.annualKg / 1000).toFixed(2)} t/year
          </small>
        </div>
        <div>
          <span>Alternative · weekday avg.</span>
          <b>{(alternativeEmissions.weeklyKg / 5).toFixed(2)} kg/day</b>
          <small>
            {alternativeEmissions.weeklyKg.toFixed(2)} kg/week ·{' '}
            {(alternativeEmissions.annualKg / 1000).toFixed(2)} t/year
          </small>
        </div>
      </div>
      <p className="impact-caveat">
        Planning estimate only. Simplified reference factors in kg CO₂e/passenger-km; actual
        vehicle, fuel, occupancy and grid mix vary.{' '}
        <a href={EMISSION_FACTOR_REFERENCE} target="_blank" rel="noreferrer">
          Factor methodology reference
        </a>
        . Route-level pollution exposure is not modeled; follow local air-quality alerts first.
      </p>
    </Panel>
  )
}
