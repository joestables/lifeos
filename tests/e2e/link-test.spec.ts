import { expect, test, type Page } from '@playwright/test'

/**
 * The page's side of the trial of the Android app in Chrome (ADR-0076); the
 * app's is LinkTest.kt. Here the test stands in for the app.
 */
const standInApp = (page: Page, answers: boolean) =>
  page.evaluate((answers) => {
    const { port1, port2 } = new MessageChannel()
    port1.onmessage = ({ data }) => {
      const [word, id, rest] = (data as string).split('|') as [string, string, string]
      if (answers) port1.postMessage(`${word === 'keep' ? 'kept' : 'pong'}|${id}|${rest.length}`)
    }
    window.postMessage('hello|1|143.0|16|Friday 09:00', location.origin, [port2])
  }, answers)

/** What a result says, by its name. */
const result = (page: Page, name: string) =>
  page.locator('dt', { hasText: name }).locator('xpath=following-sibling::dd[1]')

test('the link test measures the link once the app has spoken, and again when asked', async ({
  page,
}) => {
  await page.goto('/link-test.html')
  await expect(result(page, 'Full screen')).toHaveText('no')
  await expect(result(page, 'Link')).toHaveText('waiting for the app')
  await expect(page.getByRole('button', { name: 'Try again' })).toBeDisabled()

  await standInApp(page, true)
  await expect(result(page, 'Last tried')).toContainText('worked')
  await expect(result(page, 'Link')).toContainText('made')
  await expect(result(page, 'The app is known by')).toHaveText('http://localhost:4174')
  await expect(result(page, 'Versions')).toHaveText('trial 1, Chrome 143.0, Android 16')
  await expect(result(page, 'Kept by the app from last time')).toHaveText('Friday 09:00')
  await expect(result(page, 'A small message')).toContainText('ms')
  await expect(result(page, '64 KB')).toContainText('ms')

  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(result(page, 'Last tried')).toContainText('worked')
  await expect(page.getByRole('button', { name: 'Try again' })).toBeEnabled()
})

test("the link test says so when the app doesn't answer", async ({ page }) => {
  await page.goto('/link-test.html')
  await standInApp(page, false)
  await expect(result(page, 'Last tried')).toContainText('no answer', { timeout: 8000 })
  await expect(page.getByRole('button', { name: 'Try again' })).toBeEnabled()
})

test('kept offline with the app’s own files, it is still the link test', async ({ page }) => {
  await page.goto('/link-test.html')
  await page.evaluate(async () => {
    await navigator.serviceWorker.register('/sw.js')
    await navigator.serviceWorker.ready
  })
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Link test' })).toBeVisible()
})
