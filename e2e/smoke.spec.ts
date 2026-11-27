import { test, expect } from '@playwright/test'
import { seedOnboardedGuest } from './helpers'

test.describe('smoke', () => {
  test.beforeEach(async ({ page }) => {
    await seedOnboardedGuest(page)
  })

  test('homepage loads dashboard shell', async ({ page, isMobile }) => {
    await page.goto('/')
    await expect(page).toHaveTitle(/AirWise AI/i)
    await expect(
      page.getByRole('heading', { level: 1, name: /Breathe a little easier/i }),
    ).toBeVisible()
    await expect(page.locator('main.main-content')).toBeVisible()
    if (isMobile) {
      await expect(page.getByRole('button', { name: 'Open navigation' })).toBeVisible()
    } else {
      await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible()
    }
  })

  test('skip link moves focus to main content', async ({ page }) => {
    await page.goto('/')
    await page.keyboard.press('Tab')
    const skip = page.getByRole('link', { name: 'Skip to main content' })
    await expect(skip).toBeFocused()
    await skip.press('Enter')
    await expect(page.locator('#overview')).toBeVisible()
  })
})
