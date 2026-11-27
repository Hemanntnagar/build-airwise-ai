export const DASHBOARD_VIEWS = [
  { label: 'Overview', view: 'overview', sectionId: 'overview' },
  { label: 'My Daily Plan', view: 'daily-plan', sectionId: 'daily-plan' },
  { label: 'Indoor Air', view: 'indoor-air', sectionId: 'indoor-air' },
  { label: 'Green Commute', view: 'simulator', sectionId: 'simulator' },
  { label: 'Family Protection', view: 'family-protection', sectionId: 'family-protection' },
  { label: 'Community', view: 'community', sectionId: 'community' },
  { label: 'AI Assistant', view: 'assistant', sectionId: 'assistant' },
  { label: 'Settings', view: 'settings', sectionId: 'settings' },
] as const

export const NAV_ITEMS = DASHBOARD_VIEWS.map(({ label, sectionId }) => ({
  label,
  sectionId,
  badge: null as string | null,
}))

export type NavLabel = (typeof DASHBOARD_VIEWS)[number]['label']
export type DashboardView = (typeof DASHBOARD_VIEWS)[number]['view']

export function labelForView(view: DashboardView): NavLabel {
  const match = DASHBOARD_VIEWS.find((item) => item.view === view)
  return match?.label ?? 'Overview'
}

export function viewForLabel(label: string): DashboardView {
  const match = DASHBOARD_VIEWS.find((item) => item.label === label)
  return match?.view ?? 'overview'
}

export function isDashboardView(value: string | null | undefined): value is DashboardView {
  if (!value) return false
  return DASHBOARD_VIEWS.some((item) => item.view === value)
}