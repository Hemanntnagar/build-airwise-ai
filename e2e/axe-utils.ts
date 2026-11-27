import type { Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

export const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] as const

export const AXE_EXCLUDES = ['.recharts-wrapper', '.recharts-surface'] as const

export async function runAxeScan(page: Page) {
  let builder = new AxeBuilder({ page }).withTags([...AXE_TAGS])
  for (const selector of AXE_EXCLUDES) {
    builder = builder.exclude(selector)
  }
  return builder.analyze()
}

export function colorContrastNodeCount(
  violations: Awaited<ReturnType<typeof runAxeScan>>['violations'],
): number {
  const colorContrast = violations.filter((v) => v.id === 'color-contrast')
  return colorContrast.reduce((sum, v) => sum + v.nodes.length, 0)
}