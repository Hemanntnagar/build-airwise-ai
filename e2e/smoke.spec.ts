import { test, expect } from '@playwright/test'
import { seedOnboardedGuest } from './helpers'

test.describe('smoke', () => {
  test.beforeEach(async ({ page }) => {
    await seedOnboardedGuest(page)
  })

  test('homepage loads marketing shell', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle(/AirWise AI/i)
    await expect(
      page.getByRole('heading', { level: 1, name: /Know the air/i }),
    ).toBeVisible()
    await expect(page.locator('main#main')).toBeVisible()
  })

  test('dashboard loads workspace shell', async ({ page, isMobile }) => {
    await page.goto('/dashboard')
    await expect(page).toHaveTitle(/Dashboard/i)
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
    await expect(page.locator('#main')).toBeVisible()
  })

  test('dashboard navigation switches views without full-page scroll', async ({ page }) => {
    await page.goto('/dashboard')
    await page.getByRole('button', { name: /My Daily Plan/i }).click()
    await expect(page).toHaveURL(/view=daily-plan/)
    await expect(page.getByRole('heading', { level: 1, name: /Your daily plan/i })).toBeVisible()
    await expect(page.getByRole('heading', { name: /What is in the mix/i })).toHaveCount(0)
  })
})
