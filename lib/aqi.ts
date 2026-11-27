import type { AqiStatus } from '@/lib/types'

export function getAqiStatus(aqi: number | null): AqiStatus {
  if (aqi === null || !Number.isFinite(aqi)) {
    return {
      label: 'Unavailable',
      description: 'No current reading',
      color: 'slate',
      advice: 'Check again shortly or use general precautions.',
    }
  }
  if (aqi <= 50) {
    return {
      label: 'Good',
      description: 'Air quality is satisfactory',
      color: 'green',
      advice: 'Enjoy outdoor activities as usual.',
    }
  }
  if (aqi <= 100) {
    return {
      label: 'Moderate',
      description: 'Acceptable for most people',
      color: 'yellow',
      advice: 'Sensitive individuals may choose lighter outdoor activity.',
    }
  }
  if (aqi <= 150) {
    return {
      label: 'Unhealthy for sensitive groups',
      description: 'Sensitive groups may be affected',
      color: 'orange',
      advice: 'Children and sensitive groups should reduce prolonged outdoor exertion.',
    }
  }
  if (aqi <= 200) {
    return {
      label: 'Unhealthy',
      description: 'Some people may experience effects',
      color: 'red',
      advice: 'Reduce prolonged or strenuous outdoor activity.',
    }
  }
  if (aqi <= 300) {
    return {
      label: 'Very unhealthy',
      description: 'Health alert: risk is increased',
      color: 'purple',
      advice: 'Avoid strenuous outdoor activity; keep outdoor time brief.',
    }
  }
  return {
    label: 'Hazardous',
    description: 'Emergency conditions',
    color: 'maroon',
    advice: 'Stay indoors where possible and follow local public-health guidance.',
  }
}
