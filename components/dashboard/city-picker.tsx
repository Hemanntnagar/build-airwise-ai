'use client'

import { useEffect, useId, useMemo, useState } from 'react'
import { ChevronDown, LocateFixed, Navigation, Search } from 'lucide-react'
import { useCitySearch } from '@/hooks/use-city-search'
import { useGeolocation } from '@/hooks/use-geolocation'
import type { City } from '@/lib/types'

type CityPickerProps = {
  selectedCity: City
  onSelectCity: (city: City) => void
}

function cityKey(city: City) {
  return `${city.name}|${city.latitude}|${city.longitude}`
}

export function CityPicker({ selectedCity, onSelectCity }: CityPickerProps) {
  const searchId = useId()
  const [query, setQuery] = useState('')
  const { results, loading, warning } = useCitySearch(query)
  const { state: geoState, requestLocation, reset: resetGeo } = useGeolocation()

  const options = useMemo(() => {
    const merged = [selectedCity, ...results]
    const seen = new Set<string>()
    return merged.filter((city) => {
      const key = cityKey(city)
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
  }, [results, selectedCity])

  useEffect(() => {
    if (geoState.status !== 'ready') return
    if (cityKey(geoState.city) === cityKey(selectedCity)) return
    onSelectCity(geoState.city)
  }, [geoState, onSelectCity, selectedCity])

  const geoMessage =
    geoState.status === 'denied' || geoState.status === 'error' ? geoState.message : ''

  return (
    <div className="city-picker-stack">
      <div className="city-picker">
        <Navigation size={15} aria-hidden="true" />
        <label className="sr-only" htmlFor="city-select">
          Select city
        </label>
        <select
          id="city-select"
          value={cityKey(selectedCity)}
          onChange={(event) => {
            const city = options.find((item) => cityKey(item) === event.target.value)
            if (city) onSelectCity(city)
          }}
        >
          {options.map((city) => (
            <option key={cityKey(city)} value={cityKey(city)}>
              {city.name}, {city.region}
            </option>
          ))}
        </select>
        <ChevronDown size={14} aria-hidden="true" />
      </div>

      <div className="city-picker-tools">
        <label className="city-search" htmlFor={searchId}>
          <Search size={14} aria-hidden="true" />
          <span className="sr-only">Search cities</span>
          <input
            id={searchId}
            type="search"
            value={query}
            placeholder="Search cities"
            onChange={(event) => setQuery(event.target.value)}
            autoComplete="off"
          />
          {loading ? <span className="city-search-status">Searching…</span> : null}
        </label>
        <button
          type="button"
          className="city-geo-button"
          onClick={() => {
            resetGeo()
            requestLocation()
          }}
          disabled={geoState.status === 'pending'}
        >
          <LocateFixed size={14} aria-hidden="true" />
          {geoState.status === 'pending' ? 'Locating…' : 'Use my location'}
        </button>
      </div>

      {warning ? <p className="city-picker-note">{warning}</p> : null}
      {geoMessage ? <p className="city-picker-note">{geoMessage}</p> : null}
      {geoState.status === 'ready' && geoState.accuracyMeters ? (
        <p className="city-picker-note">
          Location accuracy about {Math.round(geoState.accuracyMeters)} m. Readings use your
          coordinates, not an exact street address.
        </p>
      ) : null}
    </div>
  )
}
