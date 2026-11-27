'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Activity, ArrowDownRight, ArrowUpRight, Bot, CarFront, Check, ChevronDown, CircleHelp, Cloud, CloudSun, Compass, House, Leaf, Menu, Moon, Navigation, RefreshCw, Send, ShieldCheck, Sparkles, Sun, Sunrise, Users, Wind, X } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Button } from '@/components/ui/button'
import { AirReading, CITIES, City, calculateEmissions, createRecommendations, getAqiStatus } from '@/lib/airwise'

const navItems = [
  { label: 'Overview', icon: Compass }, { label: 'My Daily Plan', icon: Check }, { label: 'Indoor Air', icon: House }, { label: 'Green Commute', icon: CarFront }, { label: 'Family Protection', icon: ShieldCheck }, { label: 'Impact Simulator', icon: Leaf }, { label: 'Community', icon: Cloud }, { label: 'AI Assistant', icon: Bot }, { label: 'Settings', icon: CircleHelp },
]

const demoReading = (city: City): AirReading => ({
  city, aqi: city.name === 'New Delhi' ? 168 : city.name === 'Bhopal' ? 92 : city.name === 'Mumbai' ? 81 : 67,
  pm25: city.name === 'New Delhi' ? 82.4 : 24.8, pm10: city.name === 'New Delhi' ? 126 : 49,
  ozone: 18, nitrogenDioxide: 23, carbonMonoxide: 224, sulphurDioxide: 8,
  temperature: 22, humidity: 48, windSpeed: 7,
  hourly: [52, 59, 70, 82, 91, 106, 123, 144, 160, 168, 161, 149, 136, 122, 108, 95].map((aqi, i) => ({ time: `${String((i + 5) % 24).padStart(2, '0')}:00`, aqi: Math.max(30, aqi + (city.name === 'New Delhi' ? 0 : -55)) })),
  updatedAt: null, source: 'Labeled demo dataset', isDemo: true,
})

function MetricCard({ label, value, unit, note, icon: Icon, tone }: { label: string; value: string; unit?: string; note: string; icon: typeof Wind; tone?: string }) {
  return <article className="metric-card"><div className="metric-top"><span>{label}</span><span className={`metric-icon ${tone ?? ''}`}><Icon size={17} aria-hidden="true" /></span></div><div className="metric-value">{value}<small>{unit}</small></div><p>{note}</p></article>
}

function PanelTitle({ eyebrow, title, action }: { eyebrow?: string; title: string; action?: React.ReactNode }) {
  return <div className="panel-heading"><div>{eyebrow && <p className="eyebrow">{eyebrow}</p>}<h2>{title}</h2></div>{action}</div>
}

export function AirWiseDashboard() {
  const [selectedCity, setSelectedCity] = useState(CITIES[0])
  const [reading, setReading] = useState<AirReading>(() => demoReading(CITIES[0]))
  const [loading, setLoading] = useState(true)
  const [activeNav, setActiveNav] = useState('Overview')
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [distance, setDistance] = useState(12)
  const [currentMode, setCurrentMode] = useState<'car' | 'motorcycle' | 'transit' | 'carpool' | 'walk' | 'cycle' | 'ev'>('car')
  const [alternativeMode, setAlternativeMode] = useState<'car' | 'motorcycle' | 'transit' | 'carpool' | 'walk' | 'cycle' | 'ev'>('transit')
  const [tripsPerWeek, setTripsPerWeek] = useState(10)
  const [occupancy, setOccupancy] = useState(1)
  const [completedChallenges, setCompletedChallenges] = useState<string[]>([])
  const [familyFocus, setFamilyFocus] = useState<string[]>([])
  const [outdoorMinutes, setOutdoorMinutes] = useState(45)
  const [language, setLanguage] = useState<'en' | 'hi' | 'hinglish'>('en')
  const [darkMode, setDarkMode] = useState(false)
  const [chat, setChat] = useState('')
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([])
  const [chatBusy, setChatBusy] = useState(false)
  const [liveError, setLiveError] = useState('')

  const loadCity = useCallback(async (city: City) => {
    setLoading(true)
    setLiveError('')
    setReading(demoReading(city))
    try {
      const response = await fetch(`/api/air-quality?lat=${city.latitude}&lon=${city.longitude}&city=${encodeURIComponent(city.name)}`, { cache: 'no-store' })
      if (!response.ok) throw new Error('Live reading unavailable')
      const data = await response.json() as AirReading
      if (data.aqi === null && data.pm25 === null) throw new Error('No current measurements returned for this location')
      setReading(data)
    } catch {
      setReading(demoReading(city))
      setLiveError('Live readings could not be reached. Showing clearly labeled sample data instead.')
    } finally { setLoading(false) }
  }, [])

  useEffect(() => { void loadCity(selectedCity) }, [loadCity, selectedCity])

  const status = getAqiStatus(reading.aqi)
  const recommendations = useMemo(() => createRecommendations(reading.aqi, reading.temperature), [reading.aqi, reading.temperature])
  const currentEmissions = calculateEmissions({ distanceKm: distance, tripsPerWeek, occupancy, mode: currentMode })
  const alternativeEmissions = calculateEmissions({ distanceKm: distance, tripsPerWeek, occupancy, mode: alternativeMode })
  const weeklySavings = currentEmissions.weeklyKg - alternativeEmissions.weeklyKg
  const modeLabels = { car: 'Private car', motorcycle: 'Motorcycle', transit: 'Public transit', carpool: 'Carpool', walk: 'Walking', cycle: 'Cycling', ev: 'Electric vehicle' }
  const familyGuidance = reading.aqi === null
    ? 'A current reading is unavailable. Check official local air-quality alerts before planning prolonged outdoor time.'
    : reading.aqi > 150
      ? 'On this higher-AQI day, consider moving strenuous activity indoors, keeping outdoor time flexible, and checking local alerts before leaving.'
      : reading.aqi > 100
        ? 'If anyone prefers extra caution, consider shorter outdoor exertion and recheck conditions before a longer trip.'
        : 'Conditions are more favorable at this reading, but air quality can change. Recheck before longer outdoor plans.'
  const greenChallenges = [
    { id: 'combine-errands', title: 'Combine nearby errands', detail: 'Plan one shared trip instead of several separate starts.' },
    { id: 'skip-idling', title: 'Skip unnecessary idling', detail: 'Switch off the engine while safely parked.' },
    { id: 'walk-short-trip', title: 'Choose a short active trip', detail: 'Walk or cycle when the route and outdoor conditions feel suitable.' },
  ]

  async function sendMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const prompt = chat.trim()
    if (!prompt || chatBusy) return
    setMessages(previous => [...previous, { role: 'user', text: prompt }])
    setChat('')
    setChatBusy(true)
    try {
      const response = await fetch('/api/assistant', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: prompt, aqi: reading.aqi, city: selectedCity.name, pm25: reading.pm25, language }) })
      if (!response.ok) throw new Error('AI unavailable')
      const result = await response.json() as { answer?: string }
      setMessages(previous => [...previous, { role: 'assistant', text: result.answer ?? 'I could not prepare an answer right now. Check your local air-quality advisories.' }])
    } catch {
      const severe = reading.aqi !== null && reading.aqi > 150
      const fallback = language === 'hi'
        ? severe ? `${selectedCity.name} में अभी US AQI ${reading.aqi} है। बाहर मेहनत वाला व्यायाम करने से बचें और निकलने से पहले स्थानीय सलाह देखें। यह सामान्य जानकारी है, चिकित्सा सलाह नहीं।` : `${selectedCity.name} में अभी US AQI ${reading.aqi ?? 'उपलब्ध नहीं'} है। लंबे समय तक बाहर रहने से पहले स्थिति फिर जाँचें। यह सामान्य जानकारी है, चिकित्सा सलाह नहीं।`
        : language === 'hinglish'
          ? severe ? `${selectedCity.name} mein abhi US AQI ${reading.aqi} hai. Outdoor strenuous exercise se bachein aur bahar jaane se pehle local advisories check karein. Yeh general guidance hai, medical advice nahi.` : `${selectedCity.name} mein abhi US AQI ${reading.aqi ?? 'available nahi'} hai. Lambi outdoor activity se pehle conditions phir check karein. Yeh general guidance hai, medical advice nahi.`
          : severe ? `The current ${status.label.toLowerCase()} reading in ${selectedCity.name} is ${reading.aqi} US AQI. Keep strenuous exercise indoors and check local advisories before going out. This is general guidance, not medical advice.` : `The current reading in ${selectedCity.name} is ${reading.aqi ?? 'unavailable'} US AQI. Check conditions again before a long outdoor activity. This is general guidance, not medical advice.`
      setMessages(previous => [...previous, { role: 'assistant', text: fallback }])
    } finally { setChatBusy(false) }
  }

  const nav = <nav aria-label="Main navigation" className="side-nav">{navItems.map(({ label, icon: Icon }) => <button key={label} type="button" onClick={() => { setActiveNav(label); setMobileNavOpen(false); if (label === 'AI Assistant') document.getElementById('assistant')?.scrollIntoView({ behavior: 'smooth' }); else if (label === 'Impact Simulator') document.getElementById('simulator')?.scrollIntoView({ behavior: 'smooth' }); else if (label === 'My Daily Plan') document.getElementById('daily-plan')?.scrollIntoView({ behavior: 'smooth' }); else if (label === 'Indoor Air') document.getElementById('indoor-air')?.scrollIntoView({ behavior: 'smooth' }); else if (label === 'Green Commute' || label === 'Impact Simulator') document.getElementById('simulator')?.scrollIntoView({ behavior: 'smooth' }); else if (label === 'Family Protection') document.getElementById('family-protection')?.scrollIntoView({ behavior: 'smooth' }); else if (label === 'Community') document.getElementById('community')?.scrollIntoView({ behavior: 'smooth' }); else if (label === 'Settings') document.getElementById('settings')?.scrollIntoView({ behavior: 'smooth' }); else document.getElementById('overview')?.scrollIntoView({ behavior: 'smooth' }) }} className={`nav-link ${activeNav === label ? 'active' : ''}`} aria-current={activeNav === label ? 'page' : undefined}><Icon size={17} aria-hidden="true"/><span>{label}</span>{label === 'AI Assistant' && <span className="nav-new">AI</span>}</button>)}</nav>

  return <div className={`app-shell ${darkMode ? 'theme-dark' : ''}`}>
    <aside className="sidebar"><a className="brand" href="#overview" aria-label="AirWise AI home"><span className="brand-mark"><Wind size={21}/></span><span>airwise<span className="brand-ai">.ai</span><small>ENVIRONMENTAL INTELLIGENCE</small></span></a>{nav}<div className="side-bottom"><div className="side-tip"><span className="tip-icon"><Leaf size={16}/></span><div><b>Small shifts matter.</b><p>One shared ride can make a difference.</p></div></div><div className="profile-chip"><span className="profile-avatar">G</span><div><b>Guest explorer</b><small>Demo workspace</small></div><ChevronDown size={15}/></div></div></aside>
    {mobileNavOpen && <div className="mobile-overlay" onClick={() => setMobileNavOpen(false)}><aside className="mobile-drawer" onClick={event => event.stopPropagation()}><button className="drawer-close" onClick={() => setMobileNavOpen(false)} aria-label="Close navigation"><X size={20}/></button><a className="brand" href="#overview"><span className="brand-mark"><Wind size={21}/></span><span>airwise<span className="brand-ai">.ai</span><small>ENVIRONMENTAL INTELLIGENCE</small></span></a>{nav}</aside></div>}
    <main className="main-content" id="overview">
      <header className="topbar"><button className="mobile-menu" onClick={() => setMobileNavOpen(true)} aria-label="Open navigation"><Menu size={20}/></button><div className="breadcrumb">Workspace <span>/</span> <b>{activeNav}</b></div><div className="top-actions"><span className="demo-label"><span className="demo-dot"/> GUEST MODE</span><span className="top-divider"/><label className="sr-only" htmlFor="assistant-language">Assistant response language</label><select id="assistant-language" className="language-button" value={language} onChange={event => setLanguage(event.target.value as 'en' | 'hi' | 'hinglish')}><option value="en">EN</option><option value="hi">हिन्दी</option><option value="hinglish">Hinglish</option></select><button className="theme-toggle" type="button" aria-pressed={darkMode} aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'} onClick={() => setDarkMode(value => !value)}>{darkMode ? <Sun size={16}/> : <Moon size={16}/>}</button><button className="avatar-button" aria-label="Guest profile">G</button></div></header>
      <div className="dashboard-content">
        <section className="welcome-row"><div><p className="eyebrow">YOUR LOCAL AIR BRIEFING <span className="eyebrow-separator">/</span> UPDATED CONDITIONS</p><h1>Breathe a little easier.</h1><p className="welcome-copy">A clearer view of today&apos;s air, and a few thoughtful ways to move through it.</p></div><div className="city-picker"><Navigation size={15}/><label className="sr-only" htmlFor="city-select">Select city</label><select id="city-select" value={selectedCity.name} onChange={event => { const city = CITIES.find(item => item.name === event.target.value); if (city) setSelectedCity(city) }}>{CITIES.map(city => <option key={city.name} value={city.name}>{city.name}, {city.region}</option>)}</select><ChevronDown size={14}/></div></section>

        {liveError && <div className="notice notice-warn" role="status"><span className="notice-dot"/>{liveError}</div>}

        <section className="hero-grid" aria-label="Current air quality summary">
          <article className={`aqi-card tone-${status.color}`}><div className="aqi-card-top"><div><span className="live-indicator"><span/> {reading.isDemo ? 'SAMPLE CONDITIONS' : 'CURRENT CONDITIONS'}</span><p className="aqi-location">{selectedCity.name} <span>·</span> US AQI standard</p></div><button className="icon-button on-dark" onClick={() => void loadCity(selectedCity)} aria-label="Refresh air quality readings"><RefreshCw size={16} className={loading ? 'spin' : ''}/></button></div><div className="aqi-content"><div><p className="aqi-number">{reading.aqi ?? '—'}</p><div className="aqi-unit">US AQI</div></div><div className="aqi-status"><span className="status-pill">{status.label}</span><p>{status.description}</p></div></div><div className="aqi-meter" role="img" aria-label={`AQI ${reading.aqi ?? 'unavailable'}; ${status.label}`}><span style={{ left: `${Math.min(Math.max((reading.aqi ?? 0) / 350 * 100, 1), 99)}%` }}/></div><div className="aqi-meter-labels"><span>Good</span><span>Moderate</span><span>Unhealthy</span><span>Hazardous</span></div><div className="aqi-advice"><ShieldCheck size={17}/><span>{status.advice}</span></div><div className="aqi-source">{reading.source}{reading.updatedAt ? ` · Updated ${new Date(reading.updatedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}` : ' · Example values for exploration only'}</div></article>
          <article className="weather-card"><div className="weather-top"><span className="weather-icon"><CloudSun size={20}/></span><span className="weather-label">LOCAL WEATHER</span><span className="weather-location">{selectedCity.name}</span></div><div className="weather-temp">{reading.temperature ?? '—'}<span>°C</span></div><p className="weather-summary">{reading.humidity !== null ? `Humidity ${reading.humidity}%` : 'Weather conditions unavailable'}</p><div className="weather-divider"/><div className="weather-stats"><div><span>WIND</span><b>{reading.windSpeed ?? '—'} <small>km/h</small></b></div><div><span>HUMIDITY</span><b>{reading.humidity ?? '—'}<small>%</small></b></div><div><span>OUTLOOK</span><b>{reading.aqi !== null && reading.aqi > 150 ? 'Take care' : 'Fair'}</b></div></div><p className="weather-footnote">Outdoor conditions can change. Recheck before heading out.</p></article>
        </section>

        <section className="metrics-grid" aria-label="Pollutant readings"><MetricCard label="PM2.5" value={reading.pm25?.toFixed(1) ?? '—'} unit="µg/m³" note="Fine particles" icon={Wind} tone="pink"/><MetricCard label="PM10" value={reading.pm10?.toFixed(0) ?? '—'} unit="µg/m³" note="Coarse particles" icon={Cloud} tone="amber"/><MetricCard label="Nitrogen dioxide" value={reading.nitrogenDioxide?.toFixed(0) ?? '—'} unit="µg/m³" note="Traffic-related" icon={ArrowUpRight} tone="blue"/><MetricCard label="Ozone" value={reading.ozone?.toFixed(0) ?? '—'} unit="µg/m³" note="Ground-level O₃" icon={Sun} tone="gold"/></section>

        <section className="content-grid">
          <article className="panel trend-panel"><PanelTitle eyebrow="A LOOK AHEAD" title="Air quality trend" action={<span className="trend-key"><i/> US AQI</span>}/><p className="panel-subtitle">{reading.isDemo ? 'Illustrative sample trend' : 'Hourly forecast'} · {selectedCity.name}</p><div className="chart-wrap" role="img" aria-label={reading.isDemo ? 'Illustrative sample AQI trend, not a forecast' : 'Hourly air quality forecast chart'}><ResponsiveContainer width="100%" height="100%"><AreaChart data={reading.hourly} margin={{ top: 8, right: 4, bottom: 0, left: -22 }}><defs><linearGradient id="aqiFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#6bd3a2" stopOpacity={0.24}/><stop offset="100%" stopColor="#6bd3a2" stopOpacity={0.01}/></linearGradient></defs><CartesianGrid stroke="#edf0ef" vertical={false}/><XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fill: '#969e9c', fontSize: 11 }} interval={3}/><YAxis axisLine={false} tickLine={false} tick={{ fill: '#969e9c', fontSize: 11 }} domain={[0, 'dataMax + 30']}/><Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e7ece9', fontSize: 12 }} formatter={(value) => [`${value} AQI`, 'Forecast']}/><Area type="monotone" dataKey="aqi" stroke="#32a873" strokeWidth={2.5} fill="url(#aqiFill)" activeDot={{ r: 4, fill: '#24895c' }}/></AreaChart></ResponsiveContainer></div><div className="chart-footnote"><span className="footnote-dot"/>Forecast from Open-Meteo · US AQI · For planning, not an official alert</div></article>
          <article className="panel plan-panel" id="daily-plan"><PanelTitle eyebrow="A PLAN THAT FITS TODAY" title="Your daily rhythm" action={<span className="personalized-tag"><Sparkles size={13}/> Practical tips</span>}/><p className="panel-subtitle">Small adjustments, based on your local air.</p><div className="recommendation-list">{recommendations.slice(0, 3).map((item, index) => { const Icon = [Sunrise, Activity, House][index]; return <div className="recommendation" key={item.time}><div className={`recommendation-icon rec-${index}`}><Icon size={17}/></div><div className="recommendation-body"><div className="recommendation-time">{item.time}<span className={`priority priority-${item.priority.toLowerCase()}`}>{item.priority} priority</span></div><b>{item.title}</b><p>{item.detail}</p></div></div> })}</div><div className="plan-disclaimer">General environmental guidance · Not medical advice</div></article>
        </section>

        <section className="lower-grid">
          <article className="panel indoor-panel" id="indoor-air"><PanelTitle eyebrow="AT HOME" title="A calmer indoor space" action={<span className="quiet-tag"><House size={13}/> No-cost ideas</span>}/><div className="indoor-intro"><span className="indoor-art"><House size={23}/><span/></span><p>Indoor air isn&apos;t measured here. These are practical steps based on today&apos;s outdoor reading.</p></div><ul className="check-list"><li><Check size={15}/><span><b>Ventilate strategically</b>Open windows when outdoor air is cleaner; keep them closed during high readings.</span></li><li><Check size={15}/><span><b>Use kitchen exhaust</b>Run a vent while cooking, especially when frying or using a gas stove.</span></li><li><Check size={15}/><span><b>Keep dust down</b>Damp-wipe surfaces and avoid indoor smoke; skip ozone-generating devices.</span></li></ul><button className="text-action" onClick={() => setActiveNav('Indoor Air')}>Explore indoor air tips <ArrowDownRight size={15}/></button></article>
          <article className="panel impact-panel" id="simulator"><PanelTitle eyebrow="YOUR EVERYDAY IMPACT" title="Try a lighter commute" action={<span className="impact-badge"><Leaf size={13}/> Estimate</span>}/><p className="panel-subtitle">Illustrative CO₂ estimate, not a city-AQI prediction.</p><div className="sim-controls"><label htmlFor="travel-distance">One-way trip distance <b>{distance} km</b></label><input id="travel-distance" type="range" min="2" max="50" step="1" value={distance} onChange={event => setDistance(Number(event.target.value))}/><label htmlFor="trips-per-week">One-way trips per week <b>{tripsPerWeek}</b></label><input id="trips-per-week" type="range" min="1" max="20" step="1" value={tripsPerWeek} onChange={event => setTripsPerWeek(Number(event.target.value))}/><label htmlFor="vehicle-occupancy">People per vehicle <b>{occupancy}</b></label><input id="vehicle-occupancy" type="range" min="1" max="5" step="1" value={occupancy} onChange={event => setOccupancy(Number(event.target.value))}/><div className="sim-fields"><label htmlFor="current-mode">Current behavior</label><select id="current-mode" value={currentMode} onChange={event => setCurrentMode(event.target.value as typeof currentMode)}>{Object.entries(modeLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select><label htmlFor="alternative-mode">Alternative</label><select id="alternative-mode" value={alternativeMode} onChange={event => setAlternativeMode(event.target.value as typeof alternativeMode)}>{Object.entries(modeLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div></div><div className="impact-result"><div><span>{weeklySavings >= 0 ? 'Potential weekly CO₂e savings' : 'Estimated weekly CO₂e increase'}</span><b>{Math.abs(weeklySavings).toFixed(2)} <small>kg</small></b></div><span className="result-arrow"><Leaf size={18}/></span></div><div className="emissions-comparison"><div><span>Current · weekday avg.</span><b>{(currentEmissions.weeklyKg / 5).toFixed(2)} kg/day</b><small>{currentEmissions.weeklyKg.toFixed(2)} kg/week · {(currentEmissions.annualKg / 1000).toFixed(2)} t/year</small></div><div><span>Alternative · weekday avg.</span><b>{(alternativeEmissions.weeklyKg / 5).toFixed(2)} kg/day</b><small>{alternativeEmissions.weeklyKg.toFixed(2)} kg/week · {(alternativeEmissions.annualKg / 1000).toFixed(2)} t/year</small></div></div><p className="impact-caveat">Planning estimate only. Simplified reference factors in kg CO₂e/passenger-km; actual vehicle, fuel, occupancy and grid mix vary. <a href="https://www.gov.uk/government/collections/government-conversion-factors-for-company-reporting" target="_blank" rel="noreferrer">Factor methodology reference</a>. Route-level pollution exposure is not modeled; follow local air-quality alerts first.</p></article>
        </section>

        <section className="feature-grid">
          <article className="panel family-panel" id="family-protection"><PanelTitle eyebrow="HOUSEHOLD CARE" title="Family protection" action={<span className="quiet-tag"><ShieldCheck size={13}/> General guidance</span>}/><p className="panel-subtitle">Choose optional planning priorities. Nothing is saved in guest mode.</p><fieldset className="family-focus-options"><legend>Who should this plan consider?</legend>{['Children', 'Older adults', 'Outdoor workers', 'Extra caution'].map(item => <label key={item}><input type="checkbox" checked={familyFocus.includes(item)} onChange={() => setFamilyFocus(current => current.includes(item) ? current.filter(value => value !== item) : [...current, item])}/><span>{item}</span></label>)}</fieldset><div className="family-guidance" role="status"><ShieldCheck size={18}/><div><b>{reading.aqi === null ? 'AQI unavailable' : `Current US AQI: ${reading.aqi} · ${status.label}`}</b><p>{familyGuidance}</p></div></div><label className="outdoor-time-label" htmlFor="outdoor-minutes">Planned outdoor activity <b>{outdoorMinutes} min</b></label><input id="outdoor-minutes" type="range" min="0" max="180" step="15" value={outdoorMinutes} onChange={event => setOutdoorMinutes(Number(event.target.value))}/><p className="family-disclaimer">Duration is a planning input only, not a dose or health-risk estimate. Follow local alerts and professional advice.</p></article>
          <article className="panel community-panel" id="community"><PanelTitle eyebrow="SMALL STEPS, SHARED" title="Community actions" action={<span className="quiet-tag"><Leaf size={13}/> {completedChallenges.length}/{greenChallenges.length} this session</span>}/><p className="panel-subtitle">Mark actions you take. This guest demo keeps them in memory only.</p><div className="challenge-list">{greenChallenges.map(challenge => { const completed = completedChallenges.includes(challenge.id); return <div className={`challenge-row ${completed ? 'is-complete' : ''}`} key={challenge.id}><div><b>{challenge.title}</b><p>{challenge.detail}</p></div><button className="challenge-toggle" type="button" aria-pressed={completed} onClick={() => setCompletedChallenges(current => completed ? current.filter(id => id !== challenge.id) : [...current, challenge.id])}>{completed ? <><Check size={14}/> Done</> : 'Mark done'}</button></div> })}</div><div className="community-privacy"><Users size={16}/><span>Community-wide totals are not available in this demo. No personal location or profile is shared.</span></div></article>
        </section>

        <section className="panel settings-panel" id="settings"><PanelTitle eyebrow="PREFERENCES & PRIVACY" title="Guest session settings" action={<span className="quiet-tag">No account connected</span>}/><p className="panel-subtitle">This workspace runs without sign-in. City, family focus, language, theme and challenge checkmarks stay in memory and are cleared when the page reloads.</p><div className="settings-grid"><div><b>Air quality data</b><p>Live Open-Meteo readings are attempted. If unavailable, the dashboard clearly labels its illustrative sample values.</p></div><div><b>Assistant</b><p>Gemini via Vercel AI Gateway when available; concise general guidance is used if the service is unavailable.</p></div><div><b>Accounts & sync</b><p>Firebase sign-in and Firestore sync are not connected in this demo, so no personal profile or activity is uploaded.</p></div></div><button className="text-action" type="button" onClick={() => { setSelectedCity(CITIES[0]); setFamilyFocus([]); setCompletedChallenges([]); setOutdoorMinutes(45); setDistance(12); setTripsPerWeek(10); setOccupancy(1); setCurrentMode('car'); setAlternativeMode('transit'); setLanguage('en'); setDarkMode(false); setMessages([]); setChat(''); setActiveNav('Overview') }}>Reset guest session <RefreshCw size={14}/></button></section>

        <section className="assistant-panel" id="assistant"><div className="assistant-heading"><span className="assistant-icon"><Bot size={21}/></span><div><p className="eyebrow">ASK AIRWISE</p><h2>A little context goes a long way.</h2><p>Ask about today&apos;s conditions in {selectedCity.name}. Answers use current readings when available.</p></div><span className="assistant-powered"><span/> Gemini powered</span></div><div className="chat-transcript" aria-live="polite">{messages.length === 0 ? <div className="suggested-prompts"><button onClick={() => setChat('Is it a good time for a walk today?')}>Is it a good time for a walk today?</button><button onClick={() => setChat('What can I do to improve indoor air?')}>How can I improve indoor air?</button><button onClick={() => setChat('What does the PM2.5 reading mean?')}>What does PM2.5 mean?</button></div> : messages.map((message, index) => <div className={`chat-message ${message.role}`} key={`${index}-${message.role}`}><span>{message.role === 'assistant' ? 'AirWise' : 'You'}</span><p>{message.text}</p></div>)}{chatBusy && <p className="chat-loading" role="status">AirWise is thinking…</p>}</div><form className="chat-form" onSubmit={sendMessage}><label className="sr-only" htmlFor="assistant-message">Ask AirWise a question</label><input id="assistant-message" value={chat} onChange={event => setChat(event.target.value)} placeholder="Ask about your air today…" maxLength={500}/><Button type="submit" disabled={chatBusy || !chat.trim()} aria-label="Send question"><Send data-icon="inline-start"/> Ask AirWise</Button></form><p className="assistant-disclaimer">General information only. Not a substitute for local public-health or medical guidance.</p></section>

        <footer className="dashboard-footer"><span><Wind size={15}/> <b>airwise.ai</b> · Breathe smarter. Live healthier. Pollute less.</span><span>{reading.isDemo ? 'Labeled sample data · not live' : 'Open-Meteo · US AQI standard'} <a href="https://open-meteo.com/en/docs/air-quality-api" target="_blank" rel="noreferrer">About our data</a></span></footer>
      </div>
    </main>
  </div>
}
