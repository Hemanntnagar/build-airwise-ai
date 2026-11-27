import { describe, expect, it } from 'vitest'
import { getAqiStatus } from '@/lib/aqi'

describe('getAqiStatus', () => {
  it('labels missing and non-finite readings as unavailable', () => {
    expect(getAqiStatus(null).label).toBe('Unavailable')
    expect(getAqiStatus(Number.NaN).color).toBe('slate')
    expect(getAqiStatus(Number.POSITIVE_INFINITY).label).toBe('Unavailable')
  })

  it('uses US AQI category boundaries', () => {
    expect(getAqiStatus(0).label).toBe('Good')
    expect(getAqiStatus(50).color).toBe('green')
    expect(getAqiStatus(51).label).toBe('Moderate')
    expect(getAqiStatus(100).color).toBe('yellow')
    expect(getAqiStatus(101).label).toBe('Unhealthy for sensitive groups')
    expect(getAqiStatus(150).color).toBe('orange')
    expect(getAqiStatus(151).label).toBe('Unhealthy')
    expect(getAqiStatus(200).color).toBe('red')
    expect(getAqiStatus(201).label).toBe('Very unhealthy')
    expect(getAqiStatus(300).color).toBe('purple')
    expect(getAqiStatus(301).label).toBe('Hazardous')
    expect(getAqiStatus(301).color).toBe('maroon')
  })
})
