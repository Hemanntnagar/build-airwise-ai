import { test, expect } from '@playwright/test'
import { colorContrastNodeCount, runAxeScan } from './axe-utils'
import { seedDarkTheme, seedOnboardedGuest } from './helpers'

/** Allow a small chart/gradient residual after recharts exclusion; tighten toward 0 over time. */
const MAX_COLOR_CONTRAST_NODES = 0

async function openDashboard(page: Parameters<typeof seedOnboardedGuest>[0]) {
  await page.goto('/dashboard')
  await page.locator('main.main-content').waitFor({ state: 'visible' })
  await page.getByRole('heading', { level: 1, name: /Breathe a little easier/i }).waitFor()
}

test.describe('accessibility', () => {
  test('light theme: no blocking axe violations and color-contrast budget', async ({ page }) => {
    await seedOnboardedGuest(page)
    await openDashboard(page)

    const results = await runAxeScan(page)
    const contrastNodes = colorContrastNodeCount(results.violations)

    test.info().annotations.push({
      type: 'a11y',
      description: `light theme color-contrast nodes: ${contrastNodes}`,
    })

    const blocking = results.violations.filter((v) => v.id !== 'color-contrast')
    expect(
      blocking,
      blocking.map((v) => `${v.id}: ${v.help} (${v.nodes.length} nodes)`).join('\n'),
    ).toEqual([])
    expect(contrastNodes, `color-contrast failures (${contrastNodes})`).toBeLessThanOrEqual(
      MAX_COLOR_CONTRAST_NODES,
    )
  })

  test('dark theme: no blocking axe violations and color-contrast budget', async ({ page }) => {
    await seedOnboardedGuest(page)
    await seedDarkTheme(page)
    await openDashboard(page)

    const results = await runAxeScan(page)
    const contrastNodes = colorContrastNodeCount(results.violations)

    test.info().annotations.push({
      type: 'a11y',
      description: `dark theme color-contrast nodes: ${contrastNodes}`,
    })

    const blocking = results.violations.filter((v) => v.id !== 'color-contrast')
    expect(
      blocking,
      blocking.map((v) => `${v.id}: ${v.help} (${v.nodes.length} nodes)`).join('\n'),
    ).toEqual([])
    expect(contrastNodes, `color-contrast failures (${contrastNodes})`).toBeLessThanOrEqual(
      MAX_COLOR_CONTRAST_NODES,
    )
  })
})