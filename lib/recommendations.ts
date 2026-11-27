import type { Recommendation } from '@/lib/types'

export function createRecommendations(
  aqi: number | null,
  temperature: number | null,
): Recommendation[] {
  const severe = aqi !== null && aqi > 150
  const moderate = aqi !== null && aqi > 100
  return [
    {
      time: 'Morning',
      title: severe
        ? 'Keep the morning commute low-exposure'
        : 'Check conditions before heading out',
      detail: severe
        ? 'Choose transit or carpool with windows closed; avoid waiting beside busy roads.'
        : 'Review the latest AQI before planning a longer outdoor trip.',
      icon: 'sunrise',
      priority: severe ? 'High' : 'Medium',
      cost: 'No cost',
    },
    {
      time: 'Midday',
      title: severe ? 'Move your workout indoors' : 'Time outdoor activity thoughtfully',
      detail: severe
        ? 'Try a lighter indoor session today. Avoid strenuous outdoor exercise while air is unhealthy.'
        : 'Choose a route away from heavy traffic when practical.',
      icon: 'activity',
      priority: severe ? 'High' : 'Low',
      cost: 'No cost',
    },
    {
      time: 'At home',
      title: moderate ? 'Ventilate during cleaner hours' : 'Air out rooms when convenient',
      detail:
        'Compare outdoor conditions before opening windows; use a kitchen exhaust vent while cooking.',
      icon: 'house',
      priority: 'Medium',
      cost: 'No cost',
    },
    {
      time: 'Evening',
      title:
        temperature !== null && temperature < 16
          ? 'Make indoor comfort the priority'
          : 'Choose a lower-emission errand',
      detail: 'Combine nearby errands or share a ride to reduce individual vehicle trips.',
      icon: 'moon',
      priority: 'Low',
      cost: 'No cost',
    },
  ]
}
