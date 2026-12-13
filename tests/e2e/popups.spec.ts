import { expect, test, type Page } from '@playwright/test'
import { itemRow, standIn } from './stand-in'

// Friday 11 December 2026, 12:40 in London.
const NOW = new Date('2026-12-11T12:40:00Z')
const id = (n: number) => `01990000-0000-7000-8000-0000000009${String(n).padStart(2, '0')}`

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
  // An open popup hides the page from the heading.
  if (path.includes('item=')) await expect(page.getByRole('dialog')).toBeVisible()
  else await expect(page.getByRole('heading', { name: 'Calendar', level: 1 })).toBeVisible()
  return db
}

const dialog = (page: Page) => page.getByRole('dialog')
const remindMe = (page: Page) => page.getByRole('dialog', { name: 'Remind me' })

async function newOne(page: Page, what: 'Task' | 'Event' | 'Reminder') {
  await page.getByRole('button', { name: 'Add', exact: true }).click()
  await page.getByRole('menuitem', { name: what }).click()
}

test('TSK-001: a new Task shows Due and Remind me; More opens the rest, then reads Fewer', async ({
  page,
}) => {
  await start(page)
  await newOne(page, 'Task')
  const d = dialog(page)
  await expect(d.getByRole('button', { name: 'Due' })).toBeVisible()
  await expect(d.getByRole('button', { name: 'Add an alert' })).toBeVisible()
  await expect(d.getByRole('button', { name: 'Do on' })).toHaveCount(0)
  await d.getByRole('button', { name: 'More fields' }).click()
  await expect(d.getByRole('button', { name: 'Do on' })).toBeVisible()
  await expect(d.getByRole('button', { name: 'Repeat' })).toBeVisible()
  await expect(d.getByRole('button', { name: 'Add notes' })).toBeVisible()
  await expect(d.getByRole('switch', { name: 'Important' })).toBeVisible()
  await d.getByRole('button', { name: 'Fewer fields' }).click()
  await expect(d.getByRole('button', { name: 'Do on' })).toHaveCount(0)
})

test('TSK-001 5: the Type switched in the header keeps the title typed', async ({ page }) => {
  await start(page)
  await newOne(page, 'Task')
  await dialog(page).getByRole('textbox', { name: 'Title' }).fill('Bins night')
  await dialog(page).getByRole('tab', { name: 'Event' }).click()
  await expect(dialog(page).getByRole('tab', { name: 'Event' })).toHaveAttribute(
    'aria-selected',
    'true',
  )
  await expect(dialog(page).getByRole('textbox', { name: 'Title' })).toHaveValue('Bins night')
  await expect(dialog(page).getByRole('combobox', { name: 'Starts time' })).toBeVisible()
  await dialog(page).getByRole('tab', { name: 'Reminder' }).click()
  await expect(dialog(page).getByRole('textbox', { name: 'Title' })).toHaveValue('Bins night')
})

test("REM-003: Remind me is rows, When, Time and Alarm; an Alarm's pill has the alarm clock", async ({
  page,
}) => {
  const db = await start(page, `/calendar?item=${id(4)}`)
  const d = dialog(page)
  await d.getByRole('button', { name: 'Add an alert' }).click()
  const r = remindMe(page)
  await r.getByRole('combobox', { name: 'When' }).click()
  await page.getByRole('option', { name: "1 day before it's due" }).click()
  await r.getByRole('combobox', { name: 'Time' }).click()
  await page.getByRole('option', { name: '20:00' }).click()
  await r.getByRole('switch', { name: 'Alarm' }).click()
  await expect(r.getByRole('button', { name: 'Remove' })).toHaveCount(0)
  await r.getByRole('button', { name: 'Done' }).click()
  const pill = d.getByRole('button', { name: /^Alert .*, alarm$/ })
  await expect(pill).toBeVisible()
  await expect.poll(() => db.alerts.filter((a) => a.item_id === id(4)).length).toBe(1)
  // Opened again, it can be removed.
  await pill.click()
  await remindMe(page).getByRole('button', { name: 'Remove' }).click()
  await expect(pill).toHaveCount(0)
  await expect.poll(() => db.alerts.filter((a) => a.item_id === id(4)).length).toBe(0)
})

test("EVT-003: an Event's Remind me is When and Alarm, minutes before it starts", async ({
  page,
}) => {
  await start(page, `/calendar?item=${id(7)}`)
  const d = dialog(page)
  await expect(d.getByRole('combobox', { name: 'Starts time' })).toHaveText(/13:30/)
  await d.getByRole('button', { name: 'Add an alert' }).click()
  const r = remindMe(page)
  await r.getByRole('combobox', { name: 'When' }).click()
  await page.getByRole('option', { name: '1 hour before' }).click()
  await expect(r.getByRole('combobox', { name: 'Time' })).toHaveCount(0)
  await r.getByRole('button', { name: 'Done' }).click()
  await expect(d.getByRole('button', { name: 'Alert 1 hour before' })).toBeVisible()
  await d.getByRole('button', { name: 'More fields' }).click()
  await expect(d.getByRole('button', { name: 'Smile Clinic' })).toBeVisible()
})

test("RMD-002: a Reminder's times, grouped by day; its last can't be removed", async ({ page }) => {
  await start(page, `/calendar?item=${id(10)}`)
  const d = dialog(page)
  await expect(d.getByText('Today', { exact: true })).toBeVisible()
  await d.getByRole('button', { name: 'Alert Today 15:00, alarm' }).click()
  const r = remindMe(page)
  await expect(r.getByRole('button', { name: 'Day' })).toBeVisible()
  await expect(r.getByRole('combobox', { name: 'When' })).toHaveCount(0)
  await expect(r.getByRole('button', { name: 'Remove' })).toHaveCount(0)
})

test('RMD-001 1: a Reminder has only its Repeat under More', async ({ page }) => {
  await start(page, `/calendar?item=${id(10)}`)
  const d = dialog(page)
  await expect(d).toBeFocused()
  await d.getByRole('button', { name: 'More fields' }).click()
  await expect(d.locator('[data-slot="field-label"]')).toHaveText(['Remind me', 'Repeat'])
})

test('look', async ({ page }, info) => {
  test.skip(!process.env.LOOK)
  const shot = async (name: string) => {
    await page.waitForTimeout(400)
    await page.screenshot({ path: `${process.env.LOOK}/${info.project.name}-${name}.png` })
  }
  await start(page)
  const open = async (path: string) => {
    // Not the heading: a popup open hides the page from it.
    await page.goto(path)
    await page.waitForLoadState('networkidle')
  }
  for (const scheme of ['dark', 'light'] as const) {
    await page.emulateMedia({ colorScheme: scheme })
    await open('/calendar')
    await newOne(page, 'Task')
    await dialog(page).getByRole('textbox', { name: 'Title' }).fill('Write Christmas cards')
    await shot(`${scheme}-new-task`)
    await dialog(page).getByRole('button', { name: 'More fields' }).click()
    await shot(`${scheme}-new-task-more`)
    await open(`/calendar?item=${id(4)}`)
    await dialog(page).getByRole('button', { name: 'Add an alert' }).click()
    await shot(`${scheme}-remind-me`)
    await open(`/calendar?item=${id(7)}`)
    await dialog(page).getByRole('button', { name: 'More fields' }).click()
    await shot(`${scheme}-event`)
    await open(`/calendar?item=${id(10)}`)
    await shot(`${scheme}-reminder`)
  }
})
