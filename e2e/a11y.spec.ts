import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { seedOnboardedGuest } from './helpers'

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] as const

/** Decorative chart internals are labeled at the container level; axe contrast on SVG ticks is noisy. */
const AXE_EXCLUDES = ['.recharts-wrapper', '.recharts-surface'] as const

test.describe('accessibility', () => {
  test.beforeEach(async ({ page }) => {
    await seedOnboardedGuest(page)
  })

  test('dashboard has no serious axe violations (excluding contrast debt)', async ({ page }) => {
    await page.goto('/')
    await page.locator('main.main-content').waitFor({ state: 'visible' })
    await page.getByRole('heading', { level: 1, name: /Breathe a little easier/i }).waitFor()

    let builder = new AxeBuilder({ page }).withTags([...AXE_TAGS])
    for (const selector of AXE_EXCLUDES) {
      builder = builder.exclude(selector)
    }
    const results = await builder.analyze()

    const colorContrast = results.violations.filter((v) => v.id === 'color-contrast')
    const colorContrastNodes = colorContrast.reduce((sum, v) => sum + v.nodes.length, 0)
    test.info().annotations.push({
      type: 'a11y',
      description: `color-contrast nodes flagged: ${colorContrastNodes} (tracked; typography pass ongoing)`,
    })

    const blocking = results.violations.filter((v) => v.id !== 'color-contrast')
    expect(
      blocking,
      blocking.map((v) => `${v.id}: ${v.help} (${v.nodes.length} nodes)`).join('\n'),
    ).toEqual([])
  })
})
