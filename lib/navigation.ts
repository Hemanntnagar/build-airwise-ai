export const NAV_ITEMS = [
  { label: 'Overview', sectionId: 'overview', badge: null },
  { label: 'My Daily Plan', sectionId: 'daily-plan', badge: null },
  { label: 'Indoor Air', sectionId: 'indoor-air', badge: null },
  { label: 'Green Commute', sectionId: 'simulator', badge: null },
  { label: 'Family Protection', sectionId: 'family-protection', badge: null },
  { label: 'Impact Simulator', sectionId: 'simulator', badge: null },
  { label: 'Community', sectionId: 'community', badge: null },
  { label: 'AI Assistant', sectionId: 'assistant', badge: null },
  { label: 'Settings', sectionId: 'settings', badge: null },
] as const

export type NavLabel = (typeof NAV_ITEMS)[number]['label']
