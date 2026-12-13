import { expect, test, type Locator, type Page } from '@playwright/test'
import { itemRow, standIn } from './stand-in'

// Friday 11 December 2026, 12:40 in London.
const NOW = new Date('2026-12-11T12:40:00Z')
const id = (n: number) => `01990000-0000-7000-8000-0000000007${String(n).padStart(2, '0')}`

test.use({ timezoneId: 'Europe/London', locale: 'en-GB' })

const event = (n: number, title: string, start: string, end: string, fields = {}) =>
  itemRow({
    id: id(n),
    type: 'event',
    title,
    starts_at: start,
    ends_at: end,
    all_day: false,
    ...fields,
  })

const rows = () => ({
  items: [
    itemRow({ id: id(1), type: 'task', title: 'Send passport photos', due_on: '2026-12-08' }),
    itemRow({ id: id(2), type: 'task', title: 'Call mum', do_on: '2026-12-11', do_at: '18:00:00' }),
    itemRow({ id: id(3), type: 'task', title: 'Pay council tax', due_on: '2026-12-11' }),
    itemRow({
      id: id(4),
      type: 'task',
      title: 'Write Christmas cards',
      do_on: '2026-12-12',
      due_on: '2026-12-18',
    }),
    itemRow({
      id: id(5),
      type: 'task',
      title: 'Order Christmas cards',
      do_on: '2026-12-10',
      status: 'done',
    }),
    event(6, 'Stand-up', '2026-12-11T09:30:00Z', '2026-12-11T09:45:00Z'),
    event(7, 'Dentist', '2026-12-11T13:30:00Z', '2026-12-11T14:00:00Z', { place: 'Smile Clinic' }),
    event(8, 'Christmas jumper day', '2026-12-11T00:00:00Z', '2026-12-12T00:00:00Z', {
      all_day: true,
    }),
    event(9, 'Haircut', '2026-12-12T10:00:00Z', '2026-12-12T10:30:00Z', { place: 'Ruffians' }),
    itemRow({ id: id(10), type: 'reminder', title: 'Move the car', do_on: '2026-12-11' }),
    itemRow({ id: id(11), type: 'task', title: 'Fix the bike light' }),
    itemRow({ id: id(12), type: 'task', title: 'Learn Japanese', status: 'idea' }),
    itemRow({ id: id(13), type: 'note', title: 'Boiler details' }),
    itemRow({
      id: id(14),
      type: 'task',
      title: 'Take the bins out',
      do_on: '2026-12-14',
      series_id: 'bins',
      occurrence_on: '2026-12-14',
    }),
    itemRow({
      id: id(15),
      type: 'meal',
      title: 'Katsu curry',
      do_on: '2026-12-11',
      slot: 'dinner',
    }),
  ],
  alerts: [
    {
      id: 'a-1',
      item_id: id(10),
      anchor: 'do_on',
      offset_days: 0,
      at_time: '15:00:00',
      alarm: true,
    },
  ],
  series: [
    {
      id: 'bins',
      mode: 'schedule',
      rule: 'FREQ=WEEKLY;BYDAY=MO',
      starts_on: '2026-12-07',
      timezone: 'Europe/London',
      template: { title: 'Take the bins out' },
      ended_on: null,
    },
  ],
})

async function start(page: Page, path = '/calendar') {
  await page.clock.setFixedTime(NOW)
  const db = await standIn(page, { signedIn: true, rows: rows(), clock: NOW })
  await page.goto(path)
  await expect(page.getByRole('heading', { name: 'Calendar', level: 1 })).toBeVisible()
  return db
}

const rowOf = (page: Page | Locator, title: string) =>
  page.locator('[data-slot="item-row"]').filter({ hasText: title })
const section = (page: Page, title: string) =>
  page.locator('[data-slot="home-section"]').filter({
    has: page.getByRole('heading', { name: title, exact: true }),
  })

test('CAL-001: Calendar in the drawer, blue; Week and Plan gone', async ({ page, isMobile }) => {
  await start(page)
  if (isMobile) await page.getByRole('button', { name: 'Menu' }).click()
  const nav = page.getByRole('navigation')
  await expect(nav.getByRole('link', { name: 'Calendar', exact: true })).toBeVisible()
  await expect(nav.getByRole('link', { name: 'Week', exact: true })).toHaveCount(0)
  await expect(nav.getByRole('link', { name: 'Plan', exact: true })).toHaveCount(0)
})

test('CAL-001 2: Week, Plan and Tasks addresses open Calendar, their day, tab and Item kept', async ({
  page,
}) => {
  await start(page, '/calendar?day=2026-12-12')
  await expect(page).toHaveURL(/\/calendar\?day=2026-12-12$/)
  await page.goto('/plan?tab=recurring')
  await expect(page).toHaveURL(/\/calendar\?tab=recurring$/)
  await page.goto('/tasks?view=recurring')
  await expect(page).toHaveURL(/\/calendar\?tab=recurring$/)
  await page.goto(`/calendar?item=${id(2)}`)
  await expect(page.getByRole('dialog')).toContainText('Call mum')
})

test('CAL-004: Tasks, Events and Reminders only; a Task on its start and due days, labelled', async ({
  page,
  isMobile,
}) => {
  await start(page)
  const today = section(page, 'Today')
  await expect(today.locator('[data-slot="item-row"]')).toHaveText([
    /Christmas jumper day/,
    /Pay council tax.*Task due/,
    /Stand-up/,
    /Dentist.*13:30–14:00.*Smile Clinic/,
    /Move the car.*15:00/,
    /Call mum.*Task start.*18:00/,
  ])
  // Gone by today: fainter.
  await expect(rowOf(page, 'Stand-up')).toHaveAttribute('data-past', 'true')
  await expect(rowOf(page, 'Dentist')).not.toHaveAttribute('data-past', 'true')
  // No Meal, no Note.
  await expect(rowOf(page, 'Katsu curry')).toHaveCount(0)
  await expect(rowOf(page, 'Boiler details')).toHaveCount(0)

  // Tomorrow it starts, due on the 18th.
  if (isMobile) await page.getByRole('gridcell', { name: /Saturday 12 December/ }).click()
  await expect(section(page, 'Tomorrow').locator('[data-slot="item-row"]')).toContainText([
    /Write Christmas cards.*Task start.*Due Fri 18 Dec/,
  ])
  await page.getByRole('gridcell', { name: /Friday 18 December/ }).click()
  await expect(rowOf(page, 'Write Christmas cards').first()).toContainText('Task due')
})

test('CAL-005: the month marks what is on each day, an overdue Task red on the day it was due', async ({
  page,
}) => {
  await start(page)
  await expect(
    page.getByRole('gridcell', { name: /Tuesday 8 December, 1 on it, overdue/ }),
  ).toBeVisible()
  await expect(
    page.getByRole('gridcell', { name: /Friday 11 December, 3 or more on it/ }),
  ).toHaveAttribute('aria-current', 'date')
  await expect(page.getByRole('gridcell', { name: /^Wednesday 9 December$/ })).toBeVisible()
})

test.describe('on a computer', () => {
  test.skip(({ isMobile }) => isMobile)

  test('CAL-003: Overdue, then each day with something on from the day chosen, the month beside', async ({
    page,
  }) => {
    await start(page)
    const overdue = section(page, 'Overdue')
    await expect(overdue).toContainText('Send passport photos')
    await expect(overdue).toContainText('Due on Tue 8 Dec')
    await expect(
      page.getByRole('main').getByRole('heading', { level: 2 }).filter({ hasNotText: 'December' }),
    ).toHaveText(['Overdue', 'Today', 'Tomorrow', 'Monday', 'Friday'])
    await expect(section(page, 'Today')).toContainText('Fri 11 Dec')

    // A week on: no Overdue, the agenda from the 18th.
    await page.getByRole('button', { name: 'Next week' }).click()
    await expect(page).toHaveURL(/day=2026-12-18/)
    await expect(section(page, 'Overdue')).toHaveCount(0)
    await expect(section(page, 'Friday')).toContainText('Write Christmas cards')

    // A day chosen in the month.
    await page.getByRole('gridcell', { name: /Thursday 10 December/ }).click()
    await expect(section(page, 'Yesterday')).toContainText('Order Christmas cards')
    await expect(rowOf(page, 'Order Christmas cards')).toHaveAttribute('data-past', 'true')
    await page.getByRole('button', { name: 'Today', exact: true }).click()
    await expect(page).toHaveURL(/\/calendar$/)
  })

  test('CAL-008: Add adds a Task, an Event or a Reminder on the day chosen', async ({ page }) => {
    const db = await start(page, '/calendar?day=2026-12-14')
    await page.getByRole('button', { name: 'Add' }).click()
    await page.getByRole('menuitem', { name: 'Task' }).click()
    const dialog = page.getByRole('dialog')
    await dialog.getByRole('textbox', { name: 'Title' }).fill('Buy stamps')
    await dialog.getByRole('button', { name: 'Save' }).click()
    await expect
      .poll(() => db.items.find((i) => i.title === 'Buy stamps')?.do_on)
      .toBe('2026-12-14')
  })
})

/** A row dragged with a mouse onto a day of the month (CAL-009). */
async function dragTo(page: Page, from: Locator, day: string) {
  // The page settled first: Overdue and the rows' facts can move a row as they arrive.
  await expect(from).toBeVisible()
  await page.waitForLoadState('networkidle')
  await from.hover()
  await page.mouse.down()
  const a = (await from.boundingBox())!
  await page.mouse.move(a.x + a.width / 2 + 20, a.y + a.height / 2, { steps: 4 })
  const b = (await page.locator(`[data-drop="${day}"]`).boundingBox())!
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 8 })
  await page.mouse.up()
}

test.describe('CAL-009: dragged to another day', () => {
  test.skip(({ isMobile }) => isMobile)

  test('1, 2: an Event keeps its time and length; Undo puts it back', async ({ page }) => {
    const db = await start(page)
    await dragTo(page, rowOf(page, 'Dentist'), '2026-12-15')
    await expect
      .poll(() => db.items.find((i) => i.id === id(7)))
      .toMatchObject({
        starts_at: '2026-12-15T13:30:00.000Z',
        ends_at: '2026-12-15T14:00:00.000Z',
      })
    await expect(section(page, 'Today')).not.toContainText('Dentist')
    await page.getByRole('button', { name: 'Undo' }).click()
    await expect(section(page, 'Today')).toContainText('Dentist')
  })

  test("1: a Task's due row moves its due date, its start row its do-on date", async ({ page }) => {
    const db = await start(page, '/calendar?day=2026-12-12')
    const friday = section(page, 'Friday')
    await dragTo(page, rowOf(friday, 'Write Christmas cards'), '2026-12-19')
    await expect
      .poll(() => db.items.find((i) => i.id === id(4)))
      .toMatchObject({ do_on: '2026-12-12', due_on: '2026-12-19' })
    await dragTo(page, rowOf(section(page, 'Tomorrow'), 'Write Christmas cards'), '2026-12-13')
    await expect
      .poll(() => db.items.find((i) => i.id === id(4)))
      .toMatchObject({ do_on: '2026-12-13', due_on: '2026-12-19' })
  })

  test('3: a repeat moves only the occurrence dragged', async ({ page }) => {
    const db = await start(page, '/calendar?day=2026-12-14')
    await dragTo(page, rowOf(page, 'Take the bins out').first(), '2026-12-16')
    await expect
      .poll(() => db.items.find((i) => i.id === id(14)))
      .toMatchObject({ do_on: '2026-12-16', occurrence_on: '2026-12-14' })
    expect(db.series.find((r) => r.id === 'bins')).toMatchObject({
      rule: 'FREQ=WEEKLY;BYDAY=MO',
    })
  })
})

test.describe('on a phone', () => {
  test.skip(({ isMobile }) => !isMobile)

  test('CAL-009 1: a row held and dragged onto a day of the month moves there', async ({
    page,
  }) => {
    const db = await start(page)
    const row = rowOf(page, 'Move the car')
    await row.dispatchEvent('pointerdown', { pointerType: 'touch', isPrimary: true, button: 0 })
    await page.waitForTimeout(500)
    await page.evaluate(() => {
      const cell = document.querySelector('[data-drop="2026-12-17"]')!.getBoundingClientRect()
      const touch = new Touch({
        identifier: 1,
        target: document.body,
        clientX: cell.left + cell.width / 2,
        clientY: cell.top + cell.height / 2,
      })
      document.dispatchEvent(new TouchEvent('touchmove', { touches: [touch], cancelable: true }))
    })
    await expect(page.locator('[data-slot="item-ghost"]')).toHaveText('Move the car')
    await expect(page.locator('[data-drop="2026-12-17"]')).toHaveClass(/ring-tc/)
    await page.evaluate(() => document.dispatchEvent(new TouchEvent('touchend')))
    await expect.poll(() => db.items.find((i) => i.id === id(10))?.do_on).toBe('2026-12-17')
    await expect(section(page, 'Today')).not.toContainText('Move the car')
  })

  test('CAL-002: the month, the arrows moving a month, the chosen day under it', async ({
    page,
  }) => {
    await start(page)
    await expect(page.getByRole('heading', { name: 'December 2026' })).toBeVisible()
    await expect(section(page, 'Today')).toContainText('Dentist')
    await page.getByRole('gridcell', { name: /Thursday 10 December/ }).click()
    await expect(section(page, 'Yesterday')).toContainText('Order Christmas cards')
    await page.getByRole('button', { name: 'Next month' }).click()
    await expect(page.getByRole('heading', { name: 'January 2027' })).toBeVisible()
    await expect(page).toHaveURL(/day=2027-01-01/)
    await expect(section(page, 'Friday')).toContainText('Nothing this day')
    await page.getByRole('button', { name: 'Today', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'December 2026' })).toBeVisible()
  })

  test('CAL-008: the Fab adds to the day chosen', async ({ page }) => {
    await start(page, '/calendar?day=2026-12-14')
    await page.getByRole('button', { name: 'Add' }).click()
    await page.getByRole('menuitem', { name: 'Reminder' }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
  })
})

test('CAL-006: Unscheduled lists the Tasks with no date; pressing one opens it', async ({
  page,
}) => {
  await start(page, '/calendar?tab=unscheduled')
  await expect(page.locator('[data-slot="item-row"]')).toHaveText([
    /Fix the bike light/,
    /Learn Japanese/,
  ])
  await page.getByRole('button', { name: 'Fix the bike light' }).click()
  await expect(page.getByRole('dialog')).toContainText('Fix the bike light')
})

test('CAL-007: Recurring lists what repeats, how, and when next', async ({ page }) => {
  await start(page, '/calendar?tab=recurring')
  const tasks = section(page, 'Tasks')
  await expect(tasks).toContainText('Take the bins out')
  await expect(tasks).toContainText('Every Monday')
  await expect(tasks).toContainText('Mon 14 Dec')
})

test('WID-002 8: opened from the Today widget\'s "+", Add is open on today', async ({ page }) => {
  await start(page, '/calendar?add=1')
  await expect(page.getByRole('menuitem', { name: 'Task' })).toBeVisible()
  await expect(page).toHaveURL(/\/calendar$/)
})

test('look', async ({ page, isMobile }, info) => {
  test.skip(!process.env.LOOK)
  for (const scheme of ['dark', 'light'] as const) {
    await page.emulateMedia({ colorScheme: scheme })
    for (const path of ['/calendar', '/calendar?tab=unscheduled', '/calendar?tab=recurring']) {
      await start(page, path)
      await page.waitForTimeout(400)
      const name = `${info.project.name}-${scheme}-${path.split('=')[1] ?? 'calendar'}`
      await page.screenshot({ path: `${process.env.LOOK}/${name}.png`, fullPage: !isMobile })
    }
  }
})
