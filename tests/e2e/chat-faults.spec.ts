/** Faults found by a read through of Chat on 24 December: each failed before its fix. */
import { expect, test, type Page } from '@playwright/test'
import { itemRow, standIn } from './stand-in'

type Options = NonNullable<Parameters<typeof standIn>[1]>
type Chat = NonNullable<NonNullable<Options['ai']>['chat']>
// Wednesday 23 December 2026, 12:00 in London.
const NOW = new Date('2026-12-23T12:00:00Z')
const id = (n: number) => `01990000-0000-7000-8000-0000000009${n}`

test.use({ timezoneId: 'Europe/London', locale: 'en-GB' })

async function start(page: Page, chat?: Chat, options: Options = {}) {
  await page.clock.setFixedTime(NOW)
  const db = await standIn(page, { signedIn: true, ...options, ai: { chat, ...options.ai } })
  await page.goto('/today')
  await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
  return db
}
const panel = (page: Page) => page.getByRole('dialog', { name: 'Chat', exact: true })
async function open(page: Page) {
  await page.getByRole('button', { name: 'Chat', exact: true }).first().click()
  await expect(panel(page).getByRole('textbox', { name: 'Message' })).toBeFocused()
  return panel(page)
}
async function say(page: Page, text: string) {
  const box = panel(page).getByRole('textbox', { name: 'Message' })
  await box.fill(text)
  await box.press('Enter')
}
const message = (n: number, role: 'me' | 'chat', text: string, at: string, more = {}) => ({
  id: id(n),
  role,
  text,
  cards: [],
  reply_to: null,
  created_at: at,
  ...more,
})

test('CHT-008 2: a message that failed stays, to try again, when another is sent', async ({
  page,
}) => {
  let works = false
  await start(page, (body) =>
    works ? { text: `Heard ${String(body.text)}` } : { reason: 'failed' },
  )
  const chat = await open(page)
  await say(page, 'First thing')
  await expect(chat.getByText('That didn’t work')).toBeVisible()
  works = true
  await say(page, 'Second thing')
  await expect(chat.getByText('Heard Second thing')).toBeVisible()
  await expect(chat.getByText('First thing', { exact: true })).toBeVisible()
  await chat.getByRole('button', { name: 'Try again' }).click()
  await expect(chat.getByText('Heard First thing')).toBeVisible()
  await expect(chat.getByRole('button', { name: 'Try again' })).toBeHidden()
})

test('CHT-009 2: New chat while it is thinking stays new', async ({ page }) => {
  let answer = () => {}
  const held = new Promise<void>((r) => (answer = r))
  await start(page, () => ({ text: 'Late answer' }), { ai: { hold: held } })
  const chat = await open(page)
  await say(page, 'Something slow')
  await expect(chat.getByRole('status')).toHaveText('Thinking')
  await chat.getByRole('button', { name: 'New chat' }).click()
  await expect(chat.getByText('Something slow')).toBeHidden()
  answer()
  await page.waitForResponse((r) => r.url().includes('/functions/v1/ai'))
  await expect(chat.getByText('What’s on today?')).toBeVisible()
  await expect(chat.getByText('Late answer')).toBeHidden()
  await expect(chat.getByText('Something slow')).toBeHidden()
})

test('CHT-009 1: closed while it was thinking, the answer is there when it comes', async ({
  page,
}) => {
  const db = await start(page, undefined, {
    rows: { chat: [message(10, 'me', 'What’s on?', '2026-12-23T11:59:40Z')] },
  })
  const chat = await open(page)
  await expect(chat.getByRole('status')).toHaveText('Thinking')
  db.chat_messages.push(
    message(11, 'chat', 'Nothing today.', '2026-12-23T12:00:01Z', { reply_to: id(10) }) as never,
  )
  await expect(chat.getByText('Nothing today.')).toBeVisible({ timeout: 10_000 })
  await expect(chat.getByRole('status')).toBeHidden()
})

test('CHT-008 2: one that never got its answer can be tried again', async ({ page }) => {
  const db = await start(page, () => ({ text: 'Here it is.' }), {
    rows: { chat: [message(12, 'me', 'What’s on?', '2026-12-23T11:30:00Z')] },
  })
  const chat = await open(page)
  await expect(chat.getByText('That didn’t work')).toBeVisible()
  await chat.getByRole('button', { name: 'Try again' }).click()
  await expect(chat.getByText('Here it is.')).toBeVisible()
  // The same message, never a second one.
  expect(db.ai_asked.find((a) => a.task === 'chat')!.id).toBe(id(12))
})

test('CHT-009 3: after a day, what was said before doesn’t come back with a new message', async ({
  page,
}) => {
  await start(page, () => ({ text: 'Morning.' }), {
    rows: {
      chat: [
        message(13, 'me', 'Yesterday’s talk', '2026-12-22T09:00:00Z'),
        message(14, 'chat', 'Yesterday’s answer', '2026-12-22T09:00:05Z', { reply_to: id(13) }),
      ],
    },
  })
  const chat = await open(page)
  await expect(chat.getByText('Yesterday’s talk')).toBeHidden()
  await say(page, 'Hello')
  await expect(chat.getByText('Morning.')).toBeVisible()
  await expect(chat.getByText('Yesterday’s talk')).toBeHidden()
})

test('CHT-008 2: saved as a Note after failing, my words are there once', async ({ page }) => {
  // The server kept my message before it failed.
  const db = await start(page, (body, held) => {
    ;(held as unknown as { chat_messages: unknown[] }).chat_messages.push({
      id: body.id,
      role: 'me',
      text: body.text,
      cards: [],
      reply_to: null,
      created_at: NOW.toISOString(),
    })
    return { reason: 'failed' }
  })
  const chat = await open(page)
  await say(page, 'Paint the hall')
  await chat.getByRole('button', { name: 'Save as a Note' }).click()
  await expect(chat.getByText('Done.')).toBeVisible()
  await expect.poll(() => db.items.filter((i) => i.title === 'Paint the hall').length).toBe(1)
  await expect.poll(() => db.chat_messages.some((m) => m.role === 'chat')).toBe(true)
  expect(db.chat_messages.filter((m) => m.role === 'me')).toHaveLength(1)
})

test('CHT-010: Send waits for the photo to be ready, so it never goes without it', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const real = window.createImageBitmap.bind(window)
    window.createImageBitmap = (async (...a: Parameters<typeof real>) => {
      await new Promise((r) => setTimeout(r, 800))
      return real(...a)
    }) as typeof createImageBitmap
  })
  const db = await start(page, () => ({ text: 'Seen.' }))
  const chat = await open(page)
  await chat.locator('input[type=file]').setInputFiles({
    name: 'poster.png',
    mimeType: 'image/png',
    buffer: Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==',
      'base64',
    ),
  })
  await chat.getByRole('textbox').fill('Add this')
  await expect(chat.getByRole('button', { name: 'Send' })).toBeDisabled()
  await chat.getByRole('textbox').press('Enter')
  expect(db.ai_asked.filter((a) => a.task === 'chat')).toHaveLength(0)
  await expect(chat.getByRole('img', { name: 'To send' })).toBeVisible()
  await chat.getByRole('button', { name: 'Send' }).click()
  await expect(chat.getByText('Seen.')).toBeVisible()
  expect(db.ai_asked.find((a) => a.task === 'chat')!.photo).toBeTruthy()
})

test('CHT-005 2: a list and a routine in one answer: each button says which it is', async ({
  page,
}) => {
  const choice = (n: number, title: string) => ({
    id: id(n),
    type: 'event',
    title,
    when: 'Fri 25 Dec',
    did: 'made',
    act: { act: { id: id(n) } },
  })
  const db = await start(page, () => ({
    text: 'Add 1 Event? Start this routine?',
    cards: [
      { kind: 'confirm', state: 'waiting', choices: [choice(20, 'Panto')] },
      {
        kind: 'routine',
        state: 'waiting',
        routine: {
          id: id(21),
          name: 'News',
          words: 'x',
          kind: 'chat',
          config: {},
          allow: [],
          rule: 'FREQ=DAILY',
          at_time: '07:00',
        },
      },
    ],
  }))
  const chat = await open(page)
  await say(page, 'Both please')
  await chat.getByRole('button', { name: 'Start routine' }).click()
  await expect.poll(() => db.ai_asked.find((a) => a.task === 'chat.confirm')?.card).toBe(1)
})

test('CHT-005 4: no Undo where it would only half undo', async ({ page }) => {
  await start(page, () => ({
    text: 'Done.',
    cards: [
      {
        kind: 'made',
        items: [
          {
            id: id(30),
            type: 'reminder',
            title: 'Bins',
            when: 'And all after',
            did: 'deleted',
            undo: [],
          },
        ],
      },
    ],
  }))
  const chat = await open(page)
  await say(page, 'Delete the bins and all after')
  await expect(chat.getByText('Bins', { exact: true })).toBeVisible()
  await expect(chat.getByRole('button', { name: /Undo/ })).toHaveCount(0)
})

test('CHT-012: what I correct while speaking is kept', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as Record<string, unknown>
    w.SpeechRecognition = undefined
    w.webkitSpeechRecognition = class {
      onresult?: (e: unknown) => void
      onend?: () => void
      start() {
        w.hear = (words: string) => this.onresult?.({ results: [[{ transcript: words }]] })
      }
      stop() {
        this.onend?.()
      }
      abort() {
        this.onend?.()
      }
    }
  })
  await start(page)
  const chat = await open(page)
  const hear = (words: string) =>
    page.evaluate((x) => (window as unknown as { hear: (w: string) => void }).hear(x), words)
  await chat.getByRole('button', { name: 'Speak' }).click()
  await hear('ring Bop')
  await chat.getByRole('textbox').fill('ring Bob')
  await hear('ring Bop tomorrow')
  await expect(chat.getByRole('textbox')).toHaveValue('ring Bob')
  await expect(chat.getByRole('button', { name: 'Speak' })).toHaveAttribute('aria-pressed', 'false')
})

test('CHT-005: undone one after another quickly, both stay undone', async ({ page }) => {
  const made = (n: number, title: string) => ({
    id: id(n),
    type: 'task',
    title,
    when: null,
    did: 'made',
    undo: [{ do: 'archive', id: id(n) }],
  })
  const db = await start(
    page,
    () => ({ text: 'Done.', cards: [{ kind: 'made', items: [made(40, 'One'), made(41, 'Two')] }] }),
    { rows: { items: [40, 41].map((n) => itemRow({ id: id(n), type: 'task', title: `T${n}` })) } },
  )
  const chat = await open(page)
  await say(page, 'Two tasks')
  await chat.getByRole('button', { name: 'Undo One' }).click()
  await chat.getByRole('button', { name: 'Undo Two' }).click()
  await expect(chat.getByText('Undone')).toHaveCount(2)
  await expect
    .poll(
      () => db.items.filter((i) => [id(40), id(41)].includes(String(i.id)) && i.archived_at).length,
    )
    .toBe(2)
})

test('CHT-004 6: Undo puts back the Alerts an Event had', async ({ page }) => {
  const db = await start(
    page,
    () => ({
      text: 'Done. Alerts: 1 hour before and at the start.',
      cards: [
        {
          kind: 'made',
          items: [
            {
              id: id(50),
              type: 'event',
              title: 'Palace v Arsenal',
              when: 'Sun 27 Dec, 19:00',
              did: 'changed',
              undo: [
                {
                  do: 'alerts',
                  id: id(50),
                  remove: [id(51), id(52)],
                  add: [
                    {
                      anchor: 'starts_at',
                      offset_days: 0,
                      at_time: null,
                      offset_minutes: -30,
                      fixed_at: null,
                      alarm: false,
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    }),
    {
      rows: {
        alerts: [51, 52].map((n) => ({
          id: id(n),
          item_id: id(50),
          fires_at: '2026-12-27T18:00:00Z',
          is_default: false,
          anchor: 'starts_at',
          offset_days: 0,
          at_time: null,
          offset_minutes: n === 51 ? -60 : 0,
          fixed_at: null,
          snoozed_until: null,
          alarm: false,
        })),
        items: [
          itemRow({
            id: id(50),
            type: 'event',
            title: 'Palace v Arsenal',
            starts_at: '2026-12-27T19:00:00Z',
            ends_at: '2026-12-27T21:00:00Z',
            all_day: false,
          }),
        ],
      },
    },
  )
  const chat = await open(page)
  await say(page, 'Reminders an hour before and at kick-off')
  await expect(chat.getByText('Alerts: 1 hour before and at the start.')).toBeVisible()
  await chat.getByRole('button', { name: 'Undo Palace v Arsenal' }).click()
  await expect(chat.getByText('Undone')).toBeVisible()
  await expect
    .poll(() => db.alerts.filter((a) => a.item_id === id(50)).map((a) => a.offset_minutes))
    .toEqual([-30])
})
