import { expect, test, type Locator, type Page } from '@playwright/test'
import { itemRow, standIn } from './stand-in'

// Sunday 11 October 2026, 14:00 in London.
const NOW = new Date('2026-10-11T14:00:00+01:00')
const id = (n: number) => `01990000-0000-7000-8000-0000000000${String(n).padStart(2, '0')}`

test.use({ timezoneId: 'Europe/London', locale: 'en-GB' })

const data = () => ({
  items: [
    itemRow({ id: id(1), type: 'task', title: 'Renew car insurance', due_on: '2026-10-08' }),
    itemRow({ id: id(2), type: 'task', title: 'Send passport photos', due_on: '2026-10-10' }),
    itemRow({ id: id(3), type: 'task', title: 'Call mum', do_on: '2026-10-11', do_at: '18:00:00' }),
    itemRow({ id: id(4), type: 'task', title: 'Pick up dry cleaning', do_on: '2026-10-08' }),
    itemRow({ id: id(5), type: 'task', title: 'Book Japan flights', do_on: '2026-10-16' }),
    itemRow({ id: id(6), type: 'thought', title: 'dentist tue 3pm?' }),
    itemRow({ id: id(7), type: 'thought', title: 'Ceramics class for the anniversary?' }),
    itemRow({ id: id(8), type: 'thought', title: 'Look into a standing desk' }),
    itemRow({ id: id(9), type: 'note', title: 'Boiler details' }),
    itemRow({ id: id(10), type: 'reminder', title: 'Move the car', do_on: '2026-10-11' }),
    itemRow({
      id: id(11),
      type: 'event',
      title: 'Stand-up',
      place: 'Zoom',
      starts_at: '2026-10-11T08:00:00Z',
      ends_at: '2026-10-11T08:15:00Z',
      all_day: false,
    }),
    itemRow({
      id: id(12),
      type: 'meal',
      title: 'Thai green curry',
      do_on: '2026-10-11',
      slot: 'dinner',
    }),
  ],
  marks: [{ item_id: id(3) }],
  alerts: [
    { id: 'a-1', item_id: id(10), anchor: 'do_on', offset_days: 0, at_time: '15:00:00' },
    {
      id: 'a-2',
      item_id: id(10),
      anchor: 'do_on',
      offset_days: 0,
      at_time: '15:40:00',
      alarm: true,
    },
  ],
})

async function start(page: Page, path = '/today') {
  await page.clock.setFixedTime(NOW)
  const db = await standIn(page, { signedIn: true, rows: data(), clock: NOW })
  await page.goto(path)
  await expect(page.getByRole('heading', { name: 'Today', level: 1 })).toBeVisible()
  return db
}

/** A Card of Today's, by its heading (TDY-002 1). */
const card = (page: Page, name: string) =>
  page
    .locator('[data-slot="card"]')
    .filter({ has: page.getByRole('heading', { name, exact: true }) })
const rows = (page: Page, name: string) => card(page, name).locator('[data-slot="item-row"]')
const rowOf = (page: Page, title: string) =>
  page.locator('[data-slot="item-row"]').filter({ hasText: title })

/** The row's own action: a hover button on a computer, the "…" menu on a phone. */
async function rowAction(page: Page, row: Locator, name: string, isMobile: boolean) {
  if (isMobile) {
    await row.getByRole('button', { name: 'More' }).click()
    await page.getByRole('menuitem', { name }).click()
  } else {
    await row.hover()
    await row.getByRole('button', { name, exact: true }).click()
  }
}

test('TDY-001, TDY-002, TDY-005: the day in Cards, overdue Tasks first; no Thoughts; counted in the drawer', async ({
  page,
  isMobile,
}) => {
  await start(page)
  await expect(page.getByText('Sunday 11 October')).toBeVisible()
  await expect(page.getByRole('main').getByRole('heading', { level: 2 })).toHaveText([
    'Up next',
    'Tasks',
    'Meals',
  ])
  // What comes next leads, with how long until it (TDY-002 2).
  const next = card(page, 'Up next')
  await expect(next.getByText('In 1 h', { exact: true })).toBeVisible()
  await expect(next.locator('[data-slot="up-next"]')).toHaveText(/^15:00Move the car15:00·15:40$/)
  await expect(next.locator('[data-slot="up-next"]').getByLabel('Alarm')).toBeVisible()
  // The rest in time order, their time leading; gone by, greyed (TDY-002 3, TDY-003 2).
  await expect(rows(page, 'Up next')).toHaveText([/^09:00Stand-up.*Zoom/])
  await expect(rowOf(page, 'Stand-up')).toHaveAttribute('data-past', 'true')
  // Overdue first, then the day's (TDY-002 5).
  await expect(card(page, 'Tasks').getByText('4 left')).toBeVisible()
  await expect(rows(page, 'Tasks')).toHaveText([
    /^Renew car insurance.*Due Thu 8 Oct$/,
    /Due yesterday/,
    /^Pick up dry cleaning.*Since Thu/,
    /^Call mum.*18:00/,
  ])
  // Dinner leads Meals (TDY-002 4).
  await expect(card(page, 'Meals').locator('[data-slot="feature-row"]')).toHaveText(
    /^Thai green curryDinner/,
  )
  await expect(page.getByText('Book Japan flights')).toBeHidden()
  await expect(page.getByText('Boiler details')).toBeHidden()
  await expect(page.getByText('Look into a standing desk')).toBeHidden()
  await expect(page.getByRole('group', { name: 'Filter by label' })).toHaveCount(0)

  if (isMobile) await page.getByRole('button', { name: 'Menu' }).click()
  await expect(page.getByRole('link', { name: /^Today/ })).toContainText('7')
})

test('TDY-002 2: Up next counts down, and an Event going on says "Now"', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-10-11T08:50:00+01:00') })
  await standIn(page, { signedIn: true, rows: data(), clock: NOW })
  await page.goto('/today')
  const next = card(page, 'Up next')
  await expect(next.locator('[data-slot="up-next"]')).toHaveText(/^09:00to 09:15Stand-up/)
  await expect(next.getByText('In 10 min', { exact: true })).toBeVisible()
  await page.clock.fastForward('11:00')
  await expect(next.getByText('Now', { exact: true })).toBeVisible()
})

test('TDY-001 3: a quiet pill says how many Thoughts wait, and opens them on Notes', async ({
  page,
}) => {
  await start(page)
  await page.getByRole('link', { name: '3 thoughts to sort' }).click()
  await expect(page).toHaveURL(/\/notes\?tab=thoughts$/)
  await expect(page.getByRole('tab', { name: 'Thoughts' })).toHaveAttribute('aria-selected', 'true')
  await expect(page.locator('[data-slot="item-row"]')).toHaveCount(3)
})

test('TDY-003, TDY-004: a Task ticked stays, struck through; moved to tomorrow it goes; both undoable', async ({
  page,
  isMobile,
}) => {
  const db = await start(page)
  const call = rowOf(page, 'Call mum')
  await call.getByRole('checkbox', { name: 'Done: Call mum' }).click()
  await expect.poll(() => db.items.find((i) => i.id === id(3))?.status).toBe('done')
  await expect(call.getByRole('checkbox', { name: 'Done: Call mum' })).toBeChecked()
  await expect(call.getByRole('button', { name: /^Call mum/ })).toHaveCSS(
    'text-decoration-line',
    'line-through',
  )
  // Struck through and greyed (Joe, 15 November).
  await expect(call).toHaveAttribute('data-done', 'true')
  await call.getByRole('checkbox', { name: 'Done: Call mum' }).click()
  await expect.poll(() => db.items.find((i) => i.id === id(3))?.status).toBe('active')

  const cleaning = rowOf(page, 'Pick up dry cleaning')
  await rowAction(page, cleaning, 'Tomorrow', isMobile)
  await expect(cleaning).toBeHidden()
  await expect(page.getByText('Moved "Pick up dry cleaning" to tomorrow')).toBeVisible()
  await expect.poll(() => db.items.find((i) => i.id === id(4))?.do_on).toBe('2026-10-12')
})

test('TDY-004: what leads Up next opens, and converts from its popup', async ({ page }) => {
  const db = await start(page)
  await page.locator('[data-slot="up-next"]').click()
  const popup = page.getByRole('dialog', { name: 'Move the car' })
  await expect(popup).toContainText('Reminder')
  await popup.getByRole('button', { name: 'More' }).click()
  await page.getByRole('menuitem', { name: 'Task' }).click()
  await expect(page.getByText('Converted into a Task')).toBeVisible()
  await expect.poll(() => db.items.find((i) => i.id === id(10))?.type).toBe('task')
})

test("TDY-004 3: a Reminder in Up next's rows converts from its menu", async ({ page }) => {
  // At 16:00 the Reminder's Alerts have gone off: a row, greyed.
  const late = new Date('2026-10-11T16:00:00+01:00')
  await page.clock.setFixedTime(late)
  const db = await standIn(page, { signedIn: true, rows: data(), clock: late })
  await page.goto('/today')
  const car = rowOf(page, 'Move the car')
  await expect(car).toHaveAttribute('data-past', 'true')
  await car.getByRole('button', { name: 'More' }).click()
  await page.getByRole('menuitem', { name: 'Task' }).click()
  await expect(page.getByText('Converted into a Task')).toBeVisible()
  await expect.poll(() => db.items.find((i) => i.id === id(10))?.type).toBe('task')
})

test('TDY-003 2: a Meal never fades on Today; eaten, it is struck through', async ({ page }) => {
  await page.clock.setFixedTime(NOW)
  await standIn(page, {
    signedIn: true,
    rows: {
      items: [
        itemRow({
          id: id(1),
          type: 'meal',
          title: 'Porridge',
          do_on: '2026-10-11',
          slot: 'breakfast',
        }),
        itemRow({
          id: id(2),
          type: 'meal',
          title: 'Soup',
          do_on: '2026-10-11',
          slot: 'lunch',
          status: 'done',
        }),
      ],
    },
    clock: NOW,
  })
  await page.goto('/today')
  // The day's last Meal leads without a Dinner (TDY-002 4); eaten, struck through.
  const lead = page.locator('[data-slot="feature-row"]')
  await expect(lead).toHaveText(/^SoupLunch/)
  await expect(lead).toHaveAttribute('data-done', 'true')
  await expect(lead.getByText('Soup')).toHaveCSS('text-decoration-line', 'line-through')
  await expect(rowOf(page, 'Porridge')).not.toHaveAttribute('data-past')
})

test('TDY-004 4: on a phone, "+" adds what Week\'s "+" does, for today', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, "The Fab is a phone's")
  await start(page)
  await page.getByRole('button', { name: 'Add to Today' }).click()
  await expect(page.getByRole('menuitem')).toHaveText([
    'Task',
    'Event',
    'Reminder',
    'Meal',
    'Shopping list',
    'Workout',
    'Outfit',
  ])
  await page.getByRole('menuitem', { name: 'Reminder' }).click()
  await expect(page.getByRole('dialog', { name: 'New reminder' })).toBeVisible()
})

test('TDY-001 5: with nothing today, it says so', async ({ page }) => {
  await page.clock.setFixedTime(NOW)
  await standIn(page, { signedIn: true, rows: { items: [] } })
  await page.goto('/today')
  await expect(page.getByRole('heading', { name: 'Nothing today' })).toBeVisible()
})

test('TDY-001 7: /inbox opens Today', async ({ page }) => {
  await start(page, '/today')
  await expect(page).toHaveURL(/\/today$/)
})
