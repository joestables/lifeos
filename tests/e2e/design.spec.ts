import { expect, test } from '@playwright/test'

/** Screenshot tests of the design-system page: unintended visual change fails CI. */
for (const colorScheme of ['dark', 'light'] as const) {
  test(`the design system looks as agreed (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme })
    await page.goto('/design')
    // The page's code loads on its own: wait for it to be drawn, not a blank page.
    await expect(page.getByRole('heading', { name: 'Design system', level: 1 })).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    // A full-page capture drops a phone's touch emulation for the shot, so
    // touch-sized controls shrink and the page's height flips between
    // shots. Instead the viewport is made the page's height: one ordinary
    // shot, touch kept.
    const viewport = page.viewportSize()!
    const height = await page.evaluate(() => document.documentElement.scrollHeight)
    await page.setViewportSize({ width: viewport.width, height })
    // Glass (tokens.md#colour-glass) blurs what is behind it, and the blur's
    // edge differs by a few hundred pixels from one drawing to the next.
    await expect(page).toHaveScreenshot(`design-${colorScheme}.png`, { maxDiffPixels: 600 })
  })
}
