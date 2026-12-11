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
    itemRow({ id: id(13), type: 'task', title: 'Return library books', due_on: '2026-10-12' }),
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

/** A section of Home's, by its heading (TDY-002 1). */
const section = (page: Page, name: string) =>
  page
    .locator('[data-slot="home-section"]')
    .filter({ has: page.getByRole('heading', { name, exact: true }) })
const rows = (page: Page, name: string) => section(page, name).locator('[data-slot="item-row"]')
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

test('TDY-001, TDY-002, TDY-005: the day in sections, overdue Tasks first; no Thoughts; counted in the drawer', async ({
  page,
  isMobile,
}) => {
  await start(page)
  await expect(page.getByRole('button', { name: 'Sunday 11 October' })).toBeVisible()
  await expect(page.getByRole('main').getByRole('heading', { level: 2 })).toHaveText([
    'Schedule',
    'Tasks',
    'Meals',
  ])
  // Events and Reminders in time order; gone by, ticked (TDY-002 2, TDY-003 2).
  await expect(rows(page, 'Schedule')).toHaveText([
    /^Stand-up, gone by09:00–09:15.*Zoom/,
    /^Move the car/,
  ])
  await expect(section(page, 'Schedule').getByText('1 of 2 done')).toBeVisible()
  await expect(rowOf(page, 'Stand-up')).toHaveAttribute('data-ticked', 'true')
  await expect(rowOf(page, 'Stand-up').getByRole('button', { name: /^Stand-up/ })).not.toHaveCSS(
    'text-decoration-line',
    'line-through',
  )
  // What comes next is tinted, with how long until it.
  const next = rowOf(page, 'Move the car')
  await expect(next).toHaveAttribute('data-next', 'true')
  await expect(next.getByText('In 1 h', { exact: true })).toBeVisible()
  await expect(next.getByLabel('Alarm')).toBeVisible()
  // Overdue first, then the day's (TDY-002 3).
  await expect(section(page, 'Tasks').getByText('4 left')).toBeVisible()
  await expect(rows(page, 'Tasks')).toHaveText([
    /^Renew car insurance.*Due Thu 8 Oct$/,
    /Due yesterday/,
    /^Pick up dry cleaning.*Since Thu/,
    /^Call mum.*18:00/,
  ])
  await expect(rows(page, 'Meals')).toHaveText([/^Thai green curryDinner/])
  await expect(page.getByText('Book Japan flights')).toBeHidden()
  await expect(page.getByText('Return library books')).toBeHidden()
  await expect(page.getByText('Boiler details')).toBeHidden()
  await expect(page.getByText('Look into a standing desk')).toBeHidden()

  if (isMobile) await page.getByRole('button', { name: 'Menu' }).click()
  await expect(page.getByRole('link', { name: /^Home/ })).toContainText('7')
})

test('TDY-002 2: what comes next counts down, and an Event going on says "Now"', async ({
  page,
}) => {
  await page.clock.install({ time: new Date('2026-10-11T08:50:00+01:00') })
  await standIn(page, { signedIn: true, rows: data(), clock: NOW })
  await page.goto('/today')
  const next = rowOf(page, 'Stand-up')
  await expect(next).toHaveAttribute('data-next', 'true')
  await expect(next.getByText('In 10 min', { exact: true })).toBeVisible()
  await page.clock.fastForward('11:00')
  await expect(next.getByText('Now', { exact: true })).toBeVisible()
})

test('TDY-007: ‹ › go from day to day, each as it will be then; Today comes back', async ({
  page,
}) => {
  await start(page)
  await page.getByRole('button', { name: 'Next day' }).click()
  await expect(page.getByRole('heading', { name: 'Tomorrow', level: 1 })).toBeVisible()
  await expect(page).toHaveURL(/\/today\?day=2026-10-12$/)
  await expect(page.getByRole('button', { name: 'Monday 12 October' })).toBeVisible()
  // Due that day: not overdue yet; nothing is next on another day.
  // Its dates said as on that day.
  await expect(rowOf(page, 'Return library books')).toContainText('Due today')
  await expect(rowOf(page, 'Return library books').locator('.text-destructive')).toHaveCount(0)
  await expect(page.locator('[data-next]')).toHaveCount(0)
  await page.getByRole('button', { name: 'Next day' }).click()
  await expect(page.getByRole('heading', { name: 'Tuesday', level: 1 })).toBeVisible()
  // Still open the day after it is due: overdue, with the others before the day's.
  await expect(rows(page, 'Tasks').nth(2)).toHaveText(/^Return library books/)
  await expect(rowOf(page, 'Return library books').locator('.text-destructive')).toHaveText(
    'Due yesterday',
  )
  await expect(rows(page, 'Tasks').nth(1)).toHaveText(/^Send passport photos/)
  await page.getByRole('button', { name: 'Today', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Today', level: 1 })).toBeVisible()
  await expect(page).toHaveURL(/\/today$/)
  // The date opens a Calendar to go to any day.
  await page.getByRole('button', { name: 'Sunday 11 October' }).click()
  await page.getByRole('button', { name: /16th/ }).click()
  await expect(page.getByRole('heading', { name: 'Friday', level: 1 })).toBeVisible()
  await expect(rowOf(page, 'Book Japan flights')).toBeVisible()
  await page.getByRole('button', { name: 'Previous day' }).click()
  await expect(page.getByRole('heading', { name: 'Thursday', level: 1 })).toBeVisible()
})

test('TDY-008: the day’s weather beside the title, its temperatures by warmth', async ({
  page,
}) => {
  await page.clock.setFixedTime(NOW)
  await standIn(page, {
    signedIn: true,
    rows: {
      ...data(),
      wardrobe: {
        settings: [{ place_name: 'Leeds', latitude: 53.8, longitude: -1.55 }],
      },
      forecast: {
        time: ['2026-10-11', '2026-10-12'],
        weather_code: [0, 61],
        temperature_2m_max: [16, 9],
        temperature_2m_min: [7, 3],
        precipitation_probability_max: [0, 80],
      },
    },
    clock: NOW,
  })
  await page.goto('/today')
  const weather = page.locator('header [data-slot="day-weather"]')
  await expect(weather).toHaveAttribute('aria-label', 'Sunny, 16° and 7°')
  await page.getByRole('button', { name: 'Next day' }).click()
  await expect(weather).toHaveAttribute('aria-label', 'Rain, 9° and 3°, 80% chance of rain')
  await page.getByRole('button', { name: 'Previous day' }).click()
  await page.getByRole('button', { name: 'Previous day' }).click()
  await expect(page.getByRole('heading', { name: 'Yesterday', level: 1 })).toBeVisible()
  await expect(weather).toHaveCount(0)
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
  // A Task keeps its strike-through (Joe, 11 December).
  await expect(call.getByRole('button', { name: /^Call mum/ })).toHaveCSS(
    'text-decoration-line',
    'line-through',
  )
  await expect(call).toHaveAttribute('data-done', 'true')
  // Its "…" has no line before its first group.
  if (!isMobile) await call.hover()
  await call.getByRole('button', { name: 'More' }).click()
  await expect(page.getByRole('menu').getByRole('separator')).toHaveCount(1)
  await page.keyboard.press('Escape')
  await call.getByRole('checkbox', { name: 'Done: Call mum' }).click()
  await expect.poll(() => db.items.find((i) => i.id === id(3))?.status).toBe('active')

  const cleaning = rowOf(page, 'Pick up dry cleaning')
  await rowAction(page, cleaning, 'Tomorrow', isMobile)
  await expect(cleaning).toBeHidden()
  await expect(page.getByText('Moved "Pick up dry cleaning" to tomorrow')).toBeVisible()
  await expect.poll(() => db.items.find((i) => i.id === id(4))?.do_on).toBe('2026-10-12')
})

test('TDY-004: what comes next opens, and converts from its popup', async ({ page }) => {
  const db = await start(page)
  await rowOf(page, 'Move the car')
    .getByRole('button', { name: /^Move the car/ })
    .click()
  const popup = page.getByRole('dialog', { name: 'Move the car' })
  await expect(popup).toContainText('Reminder')
  await popup.getByRole('button', { name: 'More' }).click()
  await page.getByRole('menuitem', { name: 'Task' }).click()
  await expect(page.getByText('Converted into a Task')).toBeVisible()
  await expect.poll(() => db.items.find((i) => i.id === id(10))?.type).toBe('task')
})

test('TDY-004 3: a Reminder in Schedule converts from its menu', async ({ page, isMobile }) => {
  // At 16:00 the Reminder's Alerts have gone off: ticked.
  const late = new Date('2026-10-11T16:00:00+01:00')
  await page.clock.setFixedTime(late)
  const db = await standIn(page, { signedIn: true, rows: data(), clock: late })
  await page.goto('/today')
  const car = rowOf(page, 'Move the car')
  await expect(car).toHaveAttribute('data-ticked', 'true')
  if (!isMobile) await car.hover()
  await car.getByRole('button', { name: 'More' }).click()
  await page.getByRole('menuitem', { name: 'Task' }).click()
  await expect(page.getByText('Converted into a Task')).toBeVisible()
  await expect.poll(() => db.items.find((i) => i.id === id(10))?.type).toBe('task')
})

test('TDY-003 2: a Meal never fades; eaten, it is ticked', async ({ page }) => {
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
  await expect(rows(page, 'Meals')).toHaveText([/^PorridgeBreakfast/, /^Soup, doneLunch/])
  await expect(section(page, 'Meals').getByText('1 of 2 eaten')).toBeVisible()
  const soup = rowOf(page, 'Soup')
  await expect(soup).toHaveAttribute('data-ticked', 'true')
  await expect(soup.getByRole('button', { name: /^Soup/ })).not.toHaveCSS(
    'text-decoration-line',
    'line-through',
  )
  await expect(rowOf(page, 'Porridge')).not.toHaveAttribute('data-past')
})

test('TDY-004 4: "Add" adds what Week\'s "+" does, for the day shown, in groups', async ({
  page,
}) => {
  await start(page)
  await page.getByRole('button', { name: 'Next day' }).click()
  await page.getByRole('button', { name: 'Add', exact: true }).click()
  const menu = page.getByRole('menu')
  await expect(menu).toContainText('Add to Mon 12 Oct')
  await expect(page.getByRole('menuitem')).toHaveText([
    'Task',
    'Event',
    'Reminder',
    'Meal',
    'Shopping list',
    'Workout',
    'Outfit',
  ])
  await expect(menu.getByRole('separator')).toHaveCount(2)
  await page.getByRole('menuitem', { name: 'Reminder' }).click()
  await expect(page.getByRole('dialog', { name: 'New reminder' })).toBeVisible()
})

test('TDY-001 5: with nothing today, it says so', async ({ page }) => {
  await page.clock.setFixedTime(NOW)
  await standIn(page, { signedIn: true, rows: { items: [] } })
  await page.goto('/today')
  await expect(page.getByRole('heading', { name: 'Nothing today' })).toBeVisible()
})

test('TDY-001 7: /inbox opens Home', async ({ page }) => {
  await start(page, '/inbox')
  await expect(page).toHaveURL(/\/today$/)
})
