import { expect, test, type Page } from '@playwright/test'
import { itemRow, standIn } from './stand-in'

/** docs/10-requirements/non-functional.md#performance. */

const TASK = itemRow({
  id: 't-1',
  type: 'task',
  title: 'Book dentist',
  do_on: new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/London' }),
})

const boxOf = (page: Page, selector: string) =>
  page
    .locator(selector)
    .filter({ visible: true })
    .first()
    .evaluate((el) => {
      const b = el.getBoundingClientRect()
      return { x: Math.round(b.x), y: Math.round(b.y), height: Math.round(b.height) }
    })

test('the opening frame shows before the code, where the top bar or drawer will be, then goes', async ({
  page,
  isMobile,
}) => {
  await standIn(page, { signedIn: true, rows: { items: [TASK] } })
  let send = () => {}
  const held = new Promise<void>((r) => (send = r))
  await page.route('**/assets/*.js', async (route) => {
    await held
    await route.continue()
  })
  await page.goto('/today', { waitUntil: 'commit' })
  await expect(page.locator('#frame')).toBeVisible()
  const parts = isMobile
    ? { frame: '#frame .size-11', app: '[data-slot="sidebar-trigger"]' }
    : { frame: '#frame .w-60', app: '[data-slot="sidebar-container"]' }
  const framed = await boxOf(page, parts.frame)
  send()
  await expect(page.getByText('Book dentist')).toBeVisible()
  await expect(page.locator('#frame')).toHaveCount(0)
  expect(await boxOf(page, parts.app)).toEqual(framed)
})

test('signed out, there is no opening frame', async ({ page }) => {
  await standIn(page)
  await page.route('**/assets/*.js', () => {})
  await page.goto('/today', { waitUntil: 'commit' })
  await expect(page.locator('#root')).toBeAttached()
  await expect(page.locator('#frame')).toBeHidden()
})

test("opening Home doesn't fetch the Notes editor; the Notes page has it ready", async ({
  page,
}) => {
  const files: string[] = []
  page.on('request', (r) => files.push(new URL(r.url()).pathname))
  await standIn(page, { signedIn: true, rows: { items: [TASK] } })
  await page.goto('/today')
  await expect(page.getByText('Book dentist')).toBeVisible()
  // The other pages' code comes once idle, the Notes page's with it.
  await expect.poll(() => files.some((f) => /\/notes-[^/]*\.js$/.test(f))).toBe(true)
  expect(files.filter((f) => /\/editor-/.test(f))).toEqual([])
  await page.goto('/notes')
  await expect.poll(() => files.some((f) => /\/editor-/.test(f))).toBe(true)
})

test('opened again, Home shows what the device kept before the server answers', async ({
  page,
}) => {
  await standIn(page, { signedIn: true, rows: { items: [TASK] } })
  await page.goto('/today')
  await expect(page.getByText('Book dentist')).toBeVisible()
  // Kept a moment after it was read.
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          new Promise<boolean>((resolve) => {
            const open = indexedDB.open('lifeos-cache')
            open.onsuccess = () => {
              const all = open.result.transaction('queries').objectStore('queries').getAll()
              all.onsuccess = () => resolve(JSON.stringify(all.result).includes('Book dentist'))
            }
          }),
      ),
    )
    .toBe(true)
  await page.route('https://stand-in.supabase.co/rest/**', () => {})
  await page.reload()
  await expect(page.getByText('Book dentist')).toBeVisible()
})
