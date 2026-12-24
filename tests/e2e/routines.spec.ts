import { expect, test, type Page } from '@playwright/test'
import { standIn } from './stand-in'

type Options = NonNullable<Parameters<typeof standIn>[1]>

// Wednesday 23 December 2026, 12:00 in London.
const NOW = new Date('2026-12-23T12:00:00Z')
const ONE = '01990000-0000-7000-8000-000000000a01'

test.use({ timezoneId: 'Europe/London', locale: 'en-GB' })

const draft = {
  id: ONE,
  name: 'Arsenal fixtures',
  words: 'Check the Arsenal fixtures',
  kind: 'fixtures',
  config: { team: 'Arsenal', sport: 'football' },
  allow: [],
  rule: 'FREQ=DAILY',
  at_time: '07:00',
}
const mine = {
  ...draft,
  at_time: '07:00:00',
  paused: false,
  last_at: '2026-12-23T07:00:20Z',
  last_ok: true,
  last_said: 'No changes.',
}

async function start(page: Page, options: Options, path = '/today') {
  await page.clock.setFixedTime(NOW)
  const db = await standIn(page, { signedIn: true, ...options })
  await page.goto(path)
  await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
  return db
}
const panel = (page: Page) => page.getByRole('dialog', { name: 'Chat', exact: true })
async function say(page: Page, text: string) {
  await page.getByRole('button', { name: 'Chat', exact: true }).first().click()
  const box = panel(page).getByRole('textbox', { name: 'Message' })
  await box.fill(text)
  await box.press('Enter')
}
const listed: Options = {
  rows: { routines: [mine] },
  ai: { chat: () => ({ text: 'Your routines:', cards: [{ kind: 'routines' }] }) },
}

test('ROU-001: the card says when it runs and what it does by itself; it starts when I say so', async ({
  page,
}) => {
  const db = await start(page, {
    ai: {
      chat: () => ({
        text: 'Start this routine?',
        cards: [{ kind: 'routine', routine: draft, state: 'waiting' }],
      }),
    },
  })
  await say(page, 'Create a routine to check the Arsenal fixtures daily')
  const chat = panel(page)
  await expect(chat.getByText('Every day, 07:00')).toBeVisible()
  await expect(chat.getByRole('list', { name: 'What it does by itself' })).toContainText(
    'Moves matches on your Calendar when their day or time changes',
  )
  expect(db.routines).toHaveLength(0)
  await chat.getByRole('button', { name: 'Start routine' }).click()
  await expect(chat.getByText(/Started/)).toBeVisible()
  expect(db.routines).toHaveLength(1)
})

test('ROU-005: my routines, each with when it runs and how it last went; paused, run and deleted there', async ({
  page,
}) => {
  const db = await start(page, listed)
  await say(page, 'Routines')
  const chat = panel(page)
  await expect(chat.getByText('Today 07:00 · No changes')).toBeVisible()
  await expect(chat.getByText('Every day, 07:00')).toBeVisible()
  const menu = async (what: string) => {
    await chat.getByRole('button', { name: 'More for Arsenal fixtures' }).click()
    await page.getByRole('menuitem', { name: what }).click()
  }
  await menu('Pause')
  await expect(chat.getByText('Paused')).toBeVisible()
  await expect.poll(() => db.routines[0]!.paused).toBe(true)
  await menu('Resume')
  await expect.poll(() => db.routines[0]!.paused).toBe(false)
  // Its next time, not the one gone by.
  expect(db.routines[0]!.next_at).toBe('2026-12-24T07:00:00.000Z')
  await menu('Run now')
  await expect(chat.getByText('Arsenal fixtures: No changes.')).toBeVisible()
  await expect(chat.getByText('Today 12:00 · No changes')).toBeVisible()
  await menu('Delete')
  await expect(chat.getByText('No routines')).toBeVisible()
  await expect.poll(() => db.routines.length).toBe(0)
})

test('ROU-004 1: its notification opens Chat, once', async ({ page }) => {
  await start(page, {}, '/today?chat=open')
  await expect(panel(page)).toBeVisible()
  await expect(page).toHaveURL(/\/today$/)
  await panel(page).getByRole('button', { name: 'Close' }).click()
  await expect(panel(page)).toBeHidden()
})
