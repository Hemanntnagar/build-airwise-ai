import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { CITIES } from '@/lib/airwise'

const nullableNumber = z.number().finite().nullable().optional()
const airResponseSchema = z.object({
  current: z.object({
    time: z.string().optional(), us_aqi: nullableNumber, pm2_5: nullableNumber, pm10: nullableNumber,
    ozone: nullableNumber, nitrogen_dioxide: nullableNumber, carbon_monoxide: nullableNumber, sulphur_dioxide: nullableNumber,
  }).optional(),
  hourly: z.object({ time: z.array(z.string()), us_aqi: z.array(nullableNumber) }).optional(),
})
const weatherResponseSchema = z.object({
  current: z.object({ temperature_2m: nullableNumber, relative_humidity_2m: nullableNumber, wind_speed_10m: nullableNumber }).optional(),
})

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams
  const cityName = params.get('city')
  const city = CITIES.find(item => item.name === cityName)
  const latitude = Number(params.get('lat'))
  const longitude = Number(params.get('lon'))
  if (!city || !Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude - city.latitude) > 0.02 || Math.abs(longitude - city.longitude) > 0.02) {
    return NextResponse.json({ error: 'Unsupported city coordinates' }, { status: 400 })
  }
  try {
    const [airResponse, weatherResponse] = await Promise.all([
      fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&current=us_aqi,pm2_5,pm10,ozone,nitrogen_dioxide,carbon_monoxide,sulphur_dioxide&hourly=us_aqi&forecast_days=1&timezone=auto`, { next: { revalidate: 900 }, signal: AbortSignal.timeout(9000) }),
      fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&forecast_days=1&timezone=auto`, { next: { revalidate: 900 }, signal: AbortSignal.timeout(9000) }),
    ])
    if (!airResponse.ok || !weatherResponse.ok) throw new Error('Upstream air or weather source failed')
    const [airResult, weatherResult] = await Promise.all([airResponse.json(), weatherResponse.json()])
    const airParsed = airResponseSchema.safeParse(airResult)
    const weatherParsed = weatherResponseSchema.safeParse(weatherResult)
    if (!airParsed.success || !weatherParsed.success) throw new Error('Upstream response did not match the expected schema')
    const air = airParsed.data
    const weather = weatherParsed.data
    const times = air.hourly?.time ?? []
    const values = air.hourly?.us_aqi ?? []
    const now = air.current?.time ? new Date(air.current.time).getTime() : Date.now()
    const upcoming = times.map((time, index) => ({ time: time.slice(11, 16), timestamp: new Date(time).getTime(), aqi: values[index] ?? null })).filter(item => item.timestamp >= now).slice(0, 12)
    const hourly = upcoming.length ? upcoming : times.slice(0, 12).map((time, index) => ({ time: time.slice(11, 16), aqi: values[index] ?? null }))
    const current = air.current ?? {}
    const weatherCurrent = weather.current ?? {}
    return NextResponse.json({
      city, aqi: current.us_aqi ?? null, pm25: current.pm2_5 ?? null, pm10: current.pm10 ?? null,
      ozone: current.ozone ?? null, nitrogenDioxide: current.nitrogen_dioxide ?? null,
      carbonMonoxide: current.carbon_monoxide ?? null, sulphurDioxide: current.sulphur_dioxide ?? null,
      temperature: weatherCurrent.temperature_2m ?? null, humidity: weatherCurrent.relative_humidity_2m ?? null,
      windSpeed: weatherCurrent.wind_speed_10m ?? null, hourly,
      updatedAt: current.time ?? new Date().toISOString(), source: 'Open-Meteo · Air Quality & Weather', isDemo: false,
    }, { headers: { 'Cache-Control': 'no-store' } })
  } catch {
    return NextResponse.json({ error: 'Air quality data is temporarily unavailable' }, { status: 503 })
  }
}
