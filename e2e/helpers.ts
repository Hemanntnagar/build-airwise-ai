import type { Page } from '@playwright/test'

const GUEST_PROFILE = {
  displayName: 'E2E Explorer',
  sensitivity: 'none',
  activityLevel: 'moderate',
  commuteMode: 'transit',
  householdFocus: [] as string[],
  outdoorMinutesTypical: 45,
  hasIndoorPurifier: false,
  onboardingCompleted: true,
}

export async function seedOnboardedGuest(page: Page): Promise<void> {
  await page.addInitScript((profile) => {
    window.localStorage.setItem('airwise:lifestyle-profile', JSON.stringify(profile))
  }, GUEST_PROFILE)
}
